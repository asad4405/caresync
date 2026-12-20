export async function uploadImageToImgBB(file: File): Promise<string> {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
        throw new Error("Missing NEXT_PUBLIC_IMGBB_API_KEY in environment variables.");
    }

    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
    });

    const data = (await res.json()) as {
        success?: boolean;
        data?: { display_url?: string; url?: string };
        error?: { message?: string };
    };

    if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Image upload failed.");
    }

    const imageUrl = data.data?.display_url || data.data?.url;
    if (!imageUrl) {
        throw new Error("ImgBB did not return an image URL.");
    }

    return imageUrl;
}