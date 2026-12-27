
"use client";

import React from "react";

const ImageUpload = ({ uploadImageHandler }) => {
  const showImageHandler = (e) => {
    const file = e.target.files[0];

    if (file) {
      uploadImageHandler(file);
    }

    e.target.value = "";
  };

  return (
    <div className="bg-white shadow-lg rounded-2xl p-4 w-full max-w-2xl">
      <label
        htmlFor="inputFile"
        className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-blue-500 transition-colors"
      >
        <p className="text-gray-600 font-medium">
          Click to upload your image
        </p>

        <p className="text-gray-400 text-sm mt-2">
          PNG, JPG or JPEG
        </p>

        <input
          type="file"
          id="inputFile"
          accept="image/*"
          className="hidden"
          onChange={showImageHandler}
        />
      </label>
    </div>
  );
};

export default ImageUpload;
