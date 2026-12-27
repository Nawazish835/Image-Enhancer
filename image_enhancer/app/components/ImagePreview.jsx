
"use client";

import Loading from "./Loading";

const ImagePreview = ({
  uploadImage,
  enhanceImage,
  loading,
  downloadImageHandler,
}) => {
  return (
    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl">

      {/* Original Image */}
      <div className="bg-white shadow-2xl rounded-2xl overflow-hidden">
        <h1 className="text-white bg-gray-800 text-center p-2 font-semibold">
          Original Image
        </h1>

        {uploadImage ? (
          <img
            src={uploadImage}
            alt="Original"
            className="w-full h-80 object-cover"
          />
        ) : (
          <div className="bg-gray-200 flex h-80 justify-center items-center p-2">
            No Image Selected
          </div>
        )}
      </div>

      {/* Enhanced Image */}
      <div className="bg-white shadow-2xl rounded-2xl overflow-hidden">
        <h1 className="text-white bg-blue-800 text-center p-2 font-semibold">
          Enhanced Image
        </h1>

        {loading ? (
          <Loading />
        ) : enhanceImage ? (
          <img
            src={enhanceImage}
            alt="Enhanced"
            className="w-full h-80 object-cover"
          />
        ) : (
          <div className="bg-gray-200 h-80 flex justify-center items-center p-2">
            No Enhanced Image
          </div>
        )}

        {enhanceImage && !loading && (
          <div className="p-4 flex justify-center">
            <button
              onClick={downloadImageHandler}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-300"
            >
              Download Enhanced Image
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default ImagePreview;
