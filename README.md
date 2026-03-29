# Image Resizer

A modern, minimalist browser-based image resizing and conversion tool built with vanilla JavaScript and Tailwind CSS.

## Features

- **No Uploads Required:** All processing is done locally in your browser. Your images never leave your device.
- **Drag & Drop:** Easy drag-and-drop interface for loading images.
- **Resize:** Precisely scale images using exact pixel dimensions or a percentage slider.
- **Aspect Ratio Lock:** Maintain the original proportions of your image while resizing.
- **High-Quality Upscaling:** Utilizes the [pica](https://github.com/nodeca/pica) library for superior image quality when magnifying.
- **Format Conversion:** Save your resized images as `JPG`, `PNG`, `WEBP`, `BMP`, or `PDF`.

## Tech Stack

- Vanilla HTML5 / CSS3 / JavaScript
- [Tailwind CSS](https://tailwindcss.com/) (via CDN) for styling
- [Pica](https://github.com/nodeca/pica) for high-quality image resizing
- [jsPDF](https://parall.ax/products/jspdf) for PDF generation

## Usage

Since this is a client-side application with no build steps, you can simply open the `index.html` file in any modern web browser to start using it.

Alternatively, you can host the files on any static web server (like GitHub Pages, Netlify, Vercel, or Nginx/Apache).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.