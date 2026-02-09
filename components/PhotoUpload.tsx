
import React from 'react';
import { Camera, Upload, X } from 'lucide-react';

interface PhotoUploadProps {
  photo: string | null;
  onPhotoChange: (base64: string | null) => void;
}

const PhotoUpload: React.FC<PhotoUploadProps> = ({ photo, onPhotoChange }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onPhotoChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`relative w-full aspect-[3/4] max-w-[180px] border-2 ${photo ? 'border-blue-500' : 'border-dashed border-blue-400'} rounded-lg flex flex-col items-center justify-center bg-blue-50/30 overflow-hidden group transition-all`}>
      {photo ? (
        <>
          <img src={photo} alt="Profile" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onPhotoChange(null)}
            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg no-print"
          >
            <X size={16} />
          </button>
        </>
      ) : (
        <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full p-4 text-center no-print hover:bg-blue-100/50 transition-colors">
          <Camera className="text-blue-500 mb-3" size={32} />
          <span className="text-sm text-blue-600 font-black uppercase tracking-tighter">사진 등록</span>
          <p className="text-[10px] text-blue-400 mt-1 font-medium">Click to upload</p>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      )}
      {!photo && <div className="hidden print-only text-xs text-gray-300 font-bold uppercase">사진 부착</div>}
    </div>
  );
};

export default PhotoUpload;
