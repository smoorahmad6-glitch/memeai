export const downloadMeme = async (containerId: string, fileName: string) => {
  const container = document.getElementById(containerId);
  if (!container) return;

  // We will create a canvas element to draw the image and text manually
  // This is more robust than html2canvas for simple image+text overlays in standard environments
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  const imgElement = container.querySelector('img') as HTMLImageElement;
  const captionElement = container.querySelector('[data-caption]') as HTMLElement;

  if (!ctx || !imgElement) return;

  // Wait for image to be fully loaded (just in case)
  if (!imgElement.complete) {
    await new Promise((resolve) => {
      imgElement.onload = resolve;
    });
  }

  // Set canvas size to match image natural size for high quality
  canvas.width = imgElement.naturalWidth;
  canvas.height = imgElement.naturalHeight;

  // Draw Image
  ctx.drawImage(imgElement, 0, 0);

  if (captionElement && captionElement.innerText) {
    // Styling similar to the UI
    const text = captionElement.innerText;
    const fontSize = Math.max(24, canvas.width / 15); // Dynamic font size
    ctx.font = `800 ${fontSize}px "Tajawal", sans-serif`;
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = fontSize / 8;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Text Wrapping Logic
    const maxWidth = canvas.width * 0.9;
    const words = text.split(' ');
    let line = '';
    const lines = [];
    const x = canvas.width / 2;
    // Position at bottom with some padding
    
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line);

    // Draw lines at the bottom
    const lineHeight = fontSize * 1.4;
    const totalHeight = lines.length * lineHeight;
    let y = canvas.height - totalHeight - (canvas.height * 0.05); // 5% padding from bottom

    // If text box is at top or needs specific styling, adjust here. 
    // For now, standard bottom text.
    
    // Draw background for text readability (optional semi-transparent black bar)
    // ctx.fillStyle = 'rgba(0,0,0,0.5)';
    // ctx.fillRect(0, y - 10, canvas.width, totalHeight + 20);

    ctx.fillStyle = 'white';
    lines.forEach((l) => {
      ctx.strokeText(l, x, y);
      ctx.fillText(l, x, y);
      y += lineHeight;
    });
  }

  // Download
  const link = document.createElement('a');
  link.download = `${fileName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
