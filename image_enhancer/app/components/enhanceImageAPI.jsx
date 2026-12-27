
export const runtime = "nodejs";
export const maxDuration = 60;

const BASE_URL = "https://techhk.aoscdn.com";

export async function POST(request) {
  try {
    const API_KEY = process.env.AOS_API_KEY;

    if (!API_KEY) {
      throw new Error("AOS API key is missing.");
    }

    const incomingData = await request.formData();
    const image = incomingData.get("image");

    if (!image || typeof image === "string") {
      return Response.json(
        { error: "Please upload a valid image." },
        { status: 400 }
      );
    }

    // Upload image
    const formData = new FormData();
    formData.append("image_file", image);
    formData.append("sync", "0");

    const uploadResponse = await fetch(
      `${BASE_URL}/api/tasks/visual/scale`,
      {
        method: "POST",
        headers: {
          "X-API-KEY": API_KEY,
        },
        body: formData,
      }
    );

    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok || !uploadData?.data?.task_id) {
      throw new Error(
        uploadData?.message || "Image upload failed."
      );
    }

    const taskId = uploadData.data.task_id;

    // Poll for enhanced image
    for (let i = 0; i < 60; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const resultResponse = await fetch(
        `${BASE_URL}/api/tasks/visual/scale/${taskId}`,
        {
          headers: {
            "X-API-KEY": API_KEY,
          },
          cache: "no-store",
        }
      );

      const resultData = await resultResponse.json();

      if (!resultResponse.ok || !resultData?.data) {
        throw new Error(
          resultData?.message || "Failed to fetch enhancement status."
        );
      }

      const result = resultData.data;

      // Success
      if (result.state === 1) {
        if (!result.image) {
          throw new Error("Enhanced image URL not found.");
        }

        return Response.json({
          success: true,
          image: result.image,
        });
      }

      // Failed
      if (result.state < 0) {
        throw new Error(
          result.state_detail || "Image enhancement failed."
        );
      }
    }

    throw new Error("Image enhancement timed out.");

  } catch (error) {
    console.error("Enhancement API Error:", error);

    return Response.json(
      {
        error: error.message || "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
