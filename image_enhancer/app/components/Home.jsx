
"use client";

import { useState } from "react";
import ImageUpload from "./ImageUpload";
import ImagePreview from "./ImagePreview";

const Home = () => {
  const [uploadImage, setUploadImage] = useState(null);
  const [enhanceImage, setEnhanceImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Upload and enhance image
  const uploadImageHandler = async (file) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    setUploadImage(URL.createObjectURL(file));
    setEnhanceImage(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/enhance", {
        method: "POST",
        body: formData,
      });

      console.log("Response Status:", response.status);

      const text = await response.text();

      console.log("Response Body:", text);

      if (!text) {
        throw new Error(
          `Empty server response. Status: ${response.status}`
        );
      }

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Server returned invalid JSON.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Enhancement failed.");
      }

      if (!data.image) {
        throw new Error("Enhanced image URL not found.");
      }

      setEnhanceImage(data.image);

    } catch (error) {
      console.error("Enhancement Error:", error);
      alert(error.message || "Failed to enhance image.");

    } finally {
      setLoading(false);
    }
  };

  // Download enhanced image
  const downloadImageHandler = async () => {
    if (!enhanceImage) return;

    try {
      const response = await fetch(enhanceImage);

      if (!response.ok) {
        throw new Error("Failed to download image.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "enhanced-image.png";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Download Error:", error);
      alert("Download failed. Please try again.");
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">

      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3">
        AI Image Enhancer
      </h1>

      <p className="text-gray-500 mb-8 text-center">
        Enhance your images with AI in just one click.
      </p>

      <ImageUpload
        uploadImageHandler={uploadImageHandler}
      />

      <ImagePreview
        uploadImage={uploadImage}
        enhanceImage={enhanceImage}
        loading={loading}
        downloadImageHandler={downloadImageHandler}
      />

    </main>
  );
};

export default Home;
