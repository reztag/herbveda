import React from 'react';
import { Camera, ImagePlus, X } from 'lucide-react';

const ImageUploader = ({
  onImageSelect,
  selectedImage,
  clearImage,
  label = 'Upload Herb Photo',
  helperText = 'Click or drag a clear leaf, flower, or stem photo.',
}) => {
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const encoded = reader.result?.split(',')[1] || '';
        onImageSelect(URL.createObjectURL(file), encoded);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="group relative">
      <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border-2 border-dashed border-[rgba(47,122,69,0.18)] bg-[linear-gradient(180deg,rgba(244,250,238,0.9),rgba(255,250,243,0.98))] transition-all group-hover:border-[rgba(47,122,69,0.34)] group-hover:shadow-xl">
        {selectedImage ? (
          <>
            <img src={selectedImage} className="h-full w-full object-cover" alt="Selected Plant" />
            <button type="button" onClick={clearImage} className="absolute right-4 top-4 rounded-full bg-white/88 p-2 shadow-lg transition hover:bg-red-500 hover:text-white">
              <X size={20} />
            </button>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 inline-flex rounded-full bg-white p-6 text-[var(--leaf)]/40 shadow-sm transition-colors group-hover:text-[var(--leaf)]">
              <Camera size={48} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[var(--leaf-deep)]">{label}</p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[var(--muted)]">{helperText}</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/72 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
              <ImagePlus size={14} />
              Supports JPG, PNG, HEIC
            </div>
          </div>
        )}
        <input type="file" className="absolute inset-0 cursor-pointer opacity-0" onChange={handleFileChange} accept="image/*" />
      </div>
    </div>
  );
};

export default ImageUploader;
