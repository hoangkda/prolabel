import fs from 'fs';
import https from 'https';
import path from 'path';

const fonts = {
  'Nunito-Bold.ttf': 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/nunito/Nunito-Bold.ttf',
  'Merriweather-Bold.ttf': 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/merriweather/Merriweather-Bold.ttf',
  'Caveat-Bold.ttf': 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/caveat/Caveat-Bold.ttf'
};

fs.mkdirSync('static/fonts', { recursive: true });

const getOptions = (urlStr) => {
  const url = new URL(urlStr);
  return {
    hostname: url.hostname,
    path: url.pathname + url.search,
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  };
};

const download = (urlString, dest, name) => {
  https.get(getOptions(urlString), (res) => {
    if (res.statusCode === 301 || res.statusCode === 302) {
      download(res.headers.location, dest, name);
    } else if (res.statusCode === 200) {
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => { file.close(); console.log(`Downloaded ${name}`); });
    } else {
      console.error(`Failed to get ${urlString} (${res.statusCode})`);
    }
  }).on('error', (err) => {
    fs.unlink(dest, () => {});
    console.error(`Error downloading ${name}: ${err.message}`);
  });
};

for (const [name, url] of Object.entries(fonts)) {
  const dest = path.join('static', 'fonts', name);
  download(url, dest, name);
}
