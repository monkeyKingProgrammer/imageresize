document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const btnChangeImage = document.getElementById('btn-change-image');
    const originalInfo = document.getElementById('original-info');
    const controlsPanel = document.getElementById('controls-panel');
    
    const inputWidth = document.getElementById('input-width');
    const inputHeight = document.getElementById('input-height');
    const btnLockRatio = document.getElementById('btn-lock-ratio');
    const iconLocked = document.getElementById('icon-locked');
    const iconUnlocked = document.getElementById('icon-unlocked');
    
    const sliderScale = document.getElementById('slider-scale');
    const scaleValue = document.getElementById('scale-value');
    
    const checkUpscale = document.getElementById('check-upscale');
    const selectFormat = document.getElementById('select-format');
    const btnSave = document.getElementById('btn-save');
    const loadingOverlay = document.getElementById('loading-overlay');
    const previewClickZone = document.getElementById('preview-click-zone');

    // State
    let currentImage = null;
    let originalWidth = 0;
    let originalHeight = 0;
    let aspectRatioLocked = true;
    let currentFilename = 'image';

    // -- File Handling --

    const handleFile = (file) => {
        if (!file || (!file.type.startsWith('image/') && !file.name.toLowerCase().endsWith('.bmp'))) {
            alert('Please select a valid image file.');
            return;
        }

        currentFilename = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                currentImage = img;
                originalWidth = img.width;
                originalHeight = img.height;
                
                imagePreview.src = e.target.result;
                originalInfo.textContent = `Original: ${originalWidth} × ${originalHeight} px`;
                
                // Show preview, hide dropzone
                dropZone.classList.add('hidden');
                previewContainer.classList.remove('hidden');
                
                // Enable controls
                controlsPanel.style.opacity = '1';
                controlsPanel.style.pointerEvents = 'auto';

                // Reset inputs
                inputWidth.value = originalWidth;
                inputHeight.value = originalHeight;
                sliderScale.value = 100;
                scaleValue.textContent = '100%';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };

    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-blue-500', 'bg-blue-50');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('border-blue-500', 'bg-blue-50');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-blue-500', 'bg-blue-50');
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
        // Reset to allow selecting the same file again if user cancels or wants to reload
        e.target.value = '';
    });

    previewClickZone.addEventListener('click', () => fileInput.click());

    btnChangeImage.addEventListener('click', () => {
        dropZone.classList.remove('hidden');
        previewContainer.classList.add('hidden');
        controlsPanel.style.opacity = '0.5';
        controlsPanel.style.pointerEvents = 'none';
        currentImage = null;
        fileInput.value = '';
    });

    // -- Controls Logic --

    const updateFromWidth = () => {
        if (!currentImage) return;
        const w = parseInt(inputWidth.value) || 1;
        if (aspectRatioLocked) {
            const h = Math.round(w * (originalHeight / originalWidth));
            inputHeight.value = h;
        }
        updateScaleSlider(w);
    };

    const updateFromHeight = () => {
        if (!currentImage) return;
        const h = parseInt(inputHeight.value) || 1;
        if (aspectRatioLocked) {
            const w = Math.round(h * (originalWidth / originalHeight));
            inputWidth.value = w;
            updateScaleSlider(w);
        } else {
            // If unlocked, slider scale becomes somewhat ambiguous, base it on width or avg
            updateScaleSlider(parseInt(inputWidth.value) || 1);
        }
    };

    const updateFromScale = () => {
        if (!currentImage) return;
        const scale = parseInt(sliderScale.value) / 100;
        scaleValue.textContent = `${sliderScale.value}%`;
        
        const w = Math.round(originalWidth * scale);
        const h = Math.round(originalHeight * scale);
        
        inputWidth.value = w || 1;
        inputHeight.value = h || 1;
    };

    const updateScaleSlider = (currentW) => {
        const scale = Math.round((currentW / originalWidth) * 100);
        // Clamp visually but allow inputs to be higher if typed directly
        if (scale >= 1 && scale <= 500) {
            sliderScale.value = scale;
        }
        scaleValue.textContent = `${scale}%`;
    };

    inputWidth.addEventListener('input', updateFromWidth);
    inputHeight.addEventListener('input', updateFromHeight);
    sliderScale.addEventListener('input', updateFromScale);

    btnLockRatio.addEventListener('click', () => {
        aspectRatioLocked = !aspectRatioLocked;
        if (aspectRatioLocked) {
            iconLocked.classList.remove('hidden');
            iconUnlocked.classList.add('hidden');
            // Re-sync height to width immediately when locking
            updateFromWidth();
        } else {
            iconLocked.classList.add('hidden');
            iconUnlocked.classList.remove('hidden');
        }
    });

    // -- Saving & Exporting --

    btnSave.addEventListener('click', async () => {
        if (!currentImage) return;
        
        loadingOverlay.classList.remove('hidden');
        loadingOverlay.classList.add('flex');

        try {
            const targetW = parseInt(inputWidth.value) || 1;
            const targetH = parseInt(inputHeight.value) || 1;
            const format = selectFormat.value;
            const useHighQuality = checkUpscale.checked;

            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');

            if (useHighQuality) {
                // Use Pica for high quality resizing
                const pica = window.pica();
                // Create an offscreen canvas to hold the original image
                const srcCanvas = document.createElement('canvas');
                srcCanvas.width = originalWidth;
                srcCanvas.height = originalHeight;
                srcCanvas.getContext('2d').drawImage(currentImage, 0, 0);

                await pica.resize(srcCanvas, canvas, {
                    unsharpAmount: 80,
                    unsharpRadius: 0.6,
                    unsharpThreshold: 2
                });
            } else {
                // Standard canvas draw
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(currentImage, 0, 0, targetW, targetH);
            }

            if (format === 'application/pdf') {
                saveAsPDF(canvas, targetW, targetH);
            } else {
                saveAsImage(canvas, format);
            }

        } catch (error) {
            console.error('Error saving image:', error);
            alert('An error occurred while saving the image.');
        } finally {
            loadingOverlay.classList.add('hidden');
            loadingOverlay.classList.remove('flex');
        }
    });

    const saveAsImage = (canvas, format) => {
        // Some browsers don't support BMP natively via toBlob, but modern Chrome/Edge do.
        // Fallback to jpeg if bmp fails or isn't supported. 
        canvas.toBlob((blob) => {
            if (!blob) {
                alert('Format not fully supported by your browser, falling back to PNG.');
                canvas.toBlob((fallbackBlob) => triggerDownload(fallbackBlob, 'png'), 'image/png');
                return;
            }
            const ext = format.split('/')[1].replace('jpeg', 'jpg');
            triggerDownload(blob, ext);
        }, format, 0.95);
    };

    const saveAsPDF = (canvas, width, height) => {
        const { jsPDF } = window.jspdf;
        // Calculate orientation
        const orientation = width > height ? 'l' : 'p';
        
        // Convert px to mm (approximate 72 dpi or just use px points)
        // We'll create a PDF matching the exact pixel dimensions (using 'pt' unit)
        const pdf = new jsPDF({
            orientation: orientation,
            unit: 'px',
            format: [width, height]
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
        pdf.save(`${currentFilename}_resized.pdf`);
    };

    const triggerDownload = (blob, ext) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFilename}_resized.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

});