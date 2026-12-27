const BASE_URL = "https://techhk.aoscdn.com";

// GET: Test API route
export async function GET() {
  return Response.json({
    success: true,
    message: "Image Enhancer API is working!",
  });
}

// POST: Upload and enhance image
export async function POST(request) {
  try {
    console.log("API ROUTE CALLED");

    const API_KEY = process.env.AOS_API_KEY;

    if (!API_KEY) {
      throw new Error("AOS API key is missing.");
    }

    // Get uploaded image
    const incomingData = await request.formData();
    const image = incomingData.get("image");

    if (!image || typeof image === "string") {
      return Response.json(
        { error: "Please upload a valid image." },
        { status: 400 }
      );
    }

    console.log("Image received:", image.name);

    // Prepare image for AOS
    const formData = new FormData();
    formData.append("image_file", image);
    formData.append("sync", "0");

    // Upload image to AOS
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

    const uploadText = await uploadResponse.text();

    console.log("AOS Upload Status:", uploadResponse.status);
    console.log("AOS Upload Response:", uploadText);

    if (!uploadText) {
      throw new Error(
        `AOS returned empty response. Status: ${uploadResponse.status}`
      );
    }

    let uploadData;

    try {
      uploadData = JSON.parse(uploadText);
    } catch {
      throw new Error("AOS returned invalid JSON.");
    }

    if (!uploadResponse.ok || !uploadData?.data?.task_id) {
      throw new Error(
        uploadData?.message || "Image upload failed."
      );
    }

    const taskId = uploadData.data.task_id;

    console.log("Task ID:", taskId);

    // Poll enhancement status
    for (let i = 0; i < 55; i++) {
      await new Promise((resolve) =>
        setTimeout(resolve, 1000)
      );

      const statusResponse = await fetch(
        `${BASE_URL}/api/tasks/visual/scale/${taskId}`,
        {
          method: "GET",
          headers: {
            "X-API-KEY": API_KEY,
          },
          cache: "no-store",
        }
      );

      const statusText = await statusResponse.text();

      console.log("AOS Status:", statusResponse.status);
      console.log("AOS Status Response:", statusText);

      if (!statusText) {
        throw new Error("AOS returned empty status response.");
      }

      let statusData;

      try {
        statusData = JSON.parse(statusText);
      } catch {
        throw new Error("Invalid AOS status response.");
      }

      if (!statusResponse.ok || !statusData?.data) {
        throw new Error(
          statusData?.message || "Failed to check enhancement status."
        );
      }

      const result = statusData.data;

      // Enhancement successful
      if (result.state === 1) {
        if (!result.image) {
          throw new Error("Enhanced image URL not found.");
        }

        console.log("Image enhancement completed!");

        return Response.json({
          success: true,
          image: result.image,
        });
      }

      // Enhancement failed
      if (result.state < 0) {
        throw new Error(
          result.state_detail || "Image enhancement failed."
        );
      }
    }

    throw new Error("Image enhancement timed out.");

  } catch (error) {
    console.error("API ROUTE ERROR:", error);

    return Response.json(
      {
        success: false,
        error: error.message || "Internal server error.",
      },
      { status: 500 }
    );
  }
}
