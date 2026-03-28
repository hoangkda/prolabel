import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { chunk } from '$lib/utils/chunk';
import type { Label } from '$lib/stores/labelStore';
import { get } from 'svelte/store';
import { ui } from '$lib/stores/uiStore';

const decHex = (hex: string) => {
  if (!hex || !hex.startsWith('#')) return rgb(0,0,0);
  const c = hex.substring(1);
  const r = parseInt(c.substring(0,2), 16) / 255;
  const g = parseInt(c.substring(2,4), 16) / 255;
  const b = parseInt(c.substring(4,6), 16) / 255;
  return rgb(r, g, b);
};

const fetchFont = async (fontType: string) => {
  let url = 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/nunito/Nunito-Bold.ttf';
  if (fontType === 'serif') url = 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/merriweather/Merriweather-Bold.ttf';
  if (fontType === 'handwriting') url = 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/caveat/Caveat-Bold.ttf';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Font CDN Error: ' + res.status);
    return await res.arrayBuffer();
  } catch (e) {
    console.warn("Lỗi tải Font, dùng mặc định:", e);
    return null;
  }
};

const embedSticker = async (pdfDoc: PDFDocument, base64: string) => {
  try {
    const isPng = base64.includes('image/png');
    const rawData = base64.split(',')[1];
    if (rawData) {
      if (isPng) return await pdfDoc.embedPng(rawData);
      return await pdfDoc.embedJpg(rawData);
    }
  } catch(e) { }
  return null;
};

export const exportPDF = async (labels: Label[]) => {
  if (labels.length === 0) return;

  const currentUI = get(ui);
  const pdfDoc = await PDFDocument.create();
  
  const customFontBytes = await fetchFont(currentUI.font);
  const font = customFontBytes ? await pdfDoc.embedFont(customFontBytes) : await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let customImageRef: any = await embedSticker(pdfDoc, currentUI.customImage || "");

  const stickerRefs: { ref: any, x: number, y: number, w: number, opacity: number }[] = [];
  if (currentUI.isAdvancedMode) {
    for (const s of currentUI.stickers) {
      const ref = await embedSticker(pdfDoc, s.dataUrl);
      if (ref) stickerRefs.push({ ref, x: s.x, y: s.y, w: s.w, opacity: s.opacity });
    }
  }

  const pages = chunk(labels, 16);
  const PAGE_WIDTH = 841.89; 
  const PAGE_HEIGHT = 595.28;
  const MARGIN = 28.35; 

  const USABLE_WIDTH = PAGE_WIDTH - (MARGIN * 2);
  const USABLE_HEIGHT = PAGE_HEIGHT - (MARGIN * 2);
  const LABEL_WIDTH = USABLE_WIDTH / 4;
  const LABEL_HEIGHT = USABLE_HEIGHT / 4;

  const bScale = currentUI.fontSizeScale || 1;

  for (const pageLabels of pages) {
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

    pageLabels.forEach((label, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);

      const labelRectX = MARGIN + (col * LABEL_WIDTH);
      const labelRectY = PAGE_HEIGHT - MARGIN - ((row + 1) * LABEL_HEIGHT);

      const template = currentUI.template;
      const shape = currentUI.shape;
      
      const PADDING = 2; 
      const x = labelRectX + PADDING;
      const y = labelRectY + PADDING;
      const w = LABEL_WIDTH - (PADDING * 2);
      const h = LABEL_HEIGHT - (PADDING * 2);

      // NỀN NHÃN
      if (shape === 'oval') {
        const cX = x + w/2; const cY = y + h/2;
        if (customImageRef) {
          page.drawImage(customImageRef, { x, y, width: w, height: h, opacity: 0.95 });
        } else {
          page.drawEllipse({ x: cX, y: cY, xScale: w/2, yScale: h/2, color: template === 'galaxy' ? rgb(0.2,0.1,0.4) : (template==='cute'? rgb(1,0.85,0.85) : rgb(0.2,0.3,0.8)) });
        }
      } else {
        if (customImageRef) {
          page.drawImage(customImageRef, { x, y, width: w, height: h, opacity: 0.95 });
        } else {
          if (template === 'galaxy') page.drawRectangle({ x, y, width: w, height: h, color: rgb(0.2, 0.1, 0.4) });
          else if (template === 'cute') page.drawRectangle({ x, y, width: w, height: h, color: rgb(1, 0.85, 0.85), borderColor: rgb(1, 0.6, 0.6), borderWidth: 2 });
          else if (template === 'minimal') page.drawRectangle({ x, y, width: w, height: h, color: rgb(0.95, 0.95, 0.95), borderColor: rgb(0.2, 0.2, 0.2), borderWidth: 1 });
          else page.drawRectangle({ x, y, width: w, height: h, color: template === 'custom' ? rgb(1,1,1) : rgb(0.2, 0.3, 0.8) });
        }
      }

      // ===================================
      // CHẾ ĐỘ THƯỜNG (Xoá Vở, mở rộng Lớp)
      // ===================================
      if (!currentUI.isAdvancedMode) {
        const innerW = w * 0.90;
        const innerH = h * 0.80;
        const innerX = x + (w - innerW) / 2;
        const innerY = y + (h - innerH) / 2;

        page.drawRectangle({
          x: innerX, y: innerY, width: innerW, height: innerH,
          color: template === 'custom' ? decHex(currentUI.customTheme.bgColor) : rgb(1, 1, 1),
          borderColor: template === 'cute' ? rgb(1, 0.7, 0.7) : (template === 'minimal' ? rgb(0,0,0) : rgb(0.5, 0.5, 0.8)),
          borderWidth: template === 'minimal' ? 1 : (template === 'custom' ? 1.5 : 2),
          opacity: template === 'galaxy' ? 0.92 : 1 
        });

        const ROW_SPACING = innerH / 5.2; 
        const START_Y = innerY + innerH - (ROW_SPACING * 1.1);
        
        let labelColorPrimary = template === 'galaxy' ? rgb(0.3, 0.1, 0.5) : (template === 'cute' ? rgb(0.8, 0.2, 0.5) : rgb(0.2, 0.2, 0.6));
        let valueColor = rgb(0.1, 0.1, 0.1); 
        let lineColor = template === 'cute' ? rgb(0.9, 0.6, 0.6) : rgb(0.6, 0.6, 0.6); 
        
        if(template === 'custom') {
          labelColorPrimary = decHex(currentUI.customTheme.labelColor);
          valueColor = decHex(currentUI.customTheme.valueColor);
          lineColor = decHex(currentUI.customTheme.lineColor);
        }
        
        const isCustomFont = !!customFontBytes;
        const smallFontSize = 7 * bScale;
        const largeFontSize = 10 * bScale;
        
        const drawField = (labelStr: string, valStr: string, curX: number, curY: number, lineW: number, valSize: number) => {
          page.drawText(labelStr, { x: curX, y: curY, size: smallFontSize, font, color: labelColorPrimary });
          const labelW = (isCustomFont ? font.widthOfTextAtSize(labelStr, smallFontSize) : fontRegular.widthOfTextAtSize(labelStr, smallFontSize));
          
          page.drawLine({
            start: { x: curX + labelW + 2, y: curY - 1.5 },
            end: { x: curX + lineW, y: curY - 1.5 },
            thickness: 1, color: lineColor, dashArray: [1.5, 2], opacity: 0.8
          });

          if(valStr) {
            page.drawText(valStr, { 
              x: curX + labelW + 4, y: curY + 1.2, size: valSize, font, color: valueColor,
              maxWidth: lineW - labelW - 6, lineHeight: valSize * 1.25, wordBreaks: [' ']
            });
          }
        };

        const startTextX = innerX + 10;
        const rowWidth = innerW - 20;

        drawField('Trường:', label.school_name || '', startTextX, START_Y, rowWidth, smallFontSize);
        
        // TRƯỜNG LỚP CHIẾM NGUYÊN DÒNG
        drawField('Lớp:', '', startTextX, START_Y - ROW_SPACING, rowWidth, smallFontSize);
        
        drawField('Họ và tên:', label.full_name || '', startTextX, START_Y - (ROW_SPACING * 2), rowWidth, largeFontSize);
        
        const subW = rowWidth * 0.55; const yearW = rowWidth * 0.45;
        drawField('Môn:', label.subject || '', startTextX, START_Y - (ROW_SPACING * 3), subW, smallFontSize);
        drawField('Năm:', label.school_year || '', startTextX + subW + 8, START_Y - (ROW_SPACING * 3), yearW - 8, smallFontSize);
      } 
      // ===================================
      // CHẾ ĐỘ NÂNG CAO (Tuỳ Màu Từng Dòng)
      // ===================================
      else {
        // Vẽ Stickers
        for (const s of stickerRefs) {
          const imgScale = (s.w * 3) / s.ref.width; 
          const imgW = s.ref.width * imgScale;
          const imgH = s.ref.height * imgScale;
          const imgX = x + (w * (s.x / 100));
          const imgY = y + h - (h * (s.y / 100)) - imgH; 
          page.drawImage(s.ref, { x: imgX, y: imgY, width: imgW, height: imgH, opacity: s.opacity/100 });
        }

        const isCustomFont = !!customFontBytes;
        const globalScale = bScale;

        // Custom Helper đọc thuộc tính của Field {x, y, color, scale}
        const drawStudioField = (fConfig: any, labelStr: string, valStr: string, baseValSize: number, totalW: number) => {
          const pX = x + w * (fConfig.x / 100);
          const pY = y + h - (h * (fConfig.y / 100)) - 10; 
          
          const finalLabelSize = 7 * globalScale * fConfig.scale;
          const finalValSize = baseValSize * globalScale * fConfig.scale;
          
          let lineCol = template === 'custom' ? decHex(currentUI.customTheme.lineColor) : rgb(0.6, 0.6, 0.6);
          let labelCol = template === 'custom' ? decHex(currentUI.customTheme.labelColor) : decHex('#4338ca');
          let valCol = decHex(fConfig.color); // Màu ghi đè cá nhân cho Giá Trị

          page.drawText(labelStr, { x: pX, y: pY, size: finalLabelSize, font, color: labelCol });
          const labelW = (isCustomFont ? font.widthOfTextAtSize(labelStr, finalLabelSize) : fontRegular.widthOfTextAtSize(labelStr, finalLabelSize));
          
          page.drawLine({
            start: { x: pX + labelW + 2, y: pY - 1.5 },
            end: { x: pX + totalW, y: pY - 1.5 },
            thickness: 1, color: lineCol, dashArray: [1.5, 2], opacity: 0.8
          });

          if(valStr) {
            page.drawText(valStr, { 
              x: pX + labelW + 4, y: pY + 1.2, size: finalValSize, font, color: valCol,
              maxWidth: totalW - labelW - 6, lineHeight: finalValSize * 1.25, wordBreaks: [' ']
            });
          }
        };

        const stdWidth = w * 0.85; 
        
        // 4 trường dữ liệu chạy độc lập không gộp chung nữa
        drawStudioField(currentUI.fieldsConfig.school, 'Trường:', label.school_name || '', 9, stdWidth);
        drawStudioField(currentUI.fieldsConfig.name, 'Họ và tên:', label.full_name || '', 12, stdWidth);
        drawStudioField(currentUI.fieldsConfig.class, 'Lớp:', '', 9, stdWidth);
        
        // Môn / Năm Học 
        const pX_Y = x + w * (currentUI.fieldsConfig.year.x / 100);
        const pY_Y = y + h - (h * (currentUI.fieldsConfig.year.y / 100)) - 10; 
        
        const yConfig = currentUI.fieldsConfig.year;
        const fySize = 7 * globalScale * yConfig.scale;
        let lineCol = template === 'custom' ? decHex(currentUI.customTheme.lineColor) : rgb(0.6,0.6,0.6);
        let labelCol = template === 'custom' ? decHex(currentUI.customTheme.labelColor) : decHex('#4338ca');
        let valCol = decHex(yConfig.color);

        const subStrW = isCustomFont ? font.widthOfTextAtSize('Môn:', fySize) : 20;
        page.drawText('Môn:', { x: pX_Y, y: pY_Y, size: fySize, font, color: labelCol });
        if(label.subject) page.drawText(label.subject, { x: pX_Y + subStrW + 4, y: pY_Y + 1, size: 9 * globalScale * yConfig.scale, font, color: valCol, maxWidth: stdWidth*0.4, wordBreaks: [' '] });
        page.drawLine({ start: {x: pX_Y + subStrW + 2, y: pY_Y - 1.5}, end: {x: pX_Y + stdWidth*0.5, y: pY_Y - 1.5}, thickness: 1, color: lineCol, dashArray: [1.5, 2] });
        
        const yearStrW = isCustomFont ? font.widthOfTextAtSize('Năm:', fySize) : 20;
        page.drawText('Năm:', { x: pX_Y + stdWidth*0.55, y: pY_Y, size: fySize, font, color: labelCol });
        if(label.school_year) page.drawText(label.school_year, { x: pX_Y + stdWidth*0.55 + yearStrW + 4, y: pY_Y + 1, size: 9 * globalScale * yConfig.scale, font, color: valCol, maxWidth: stdWidth*0.4, wordBreaks: [' '] });
        page.drawLine({ start: {x: pX_Y + stdWidth*0.55 + yearStrW + 2, y: pY_Y - 1.5}, end: {x: pX_Y + stdWidth, y: pY_Y - 1.5}, thickness: 1, color: lineCol, dashArray: [1.5, 2] });
      }
    });
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement("a");
  a.href = url;
  a.download = `tem_nhan_vo_${new Date().getTime()}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000); 
};
