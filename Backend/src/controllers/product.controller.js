
import productmodel from "../models/product.model.js";
import { uploadImage } from "../services/storage.services.js";

export async function CreateProduct(req, res) {
    try {
        const { title, description, price_amount, price_currency } = req.body;

        const seller = req.user;

        async function uploadSingleImage(file) {
            return await uploadImage({
                buffer: file.buffer,
                fileName: file.originalname,
                folder: "snitch/products"
            });
        }

        // Upload all images concurrently
        const uploadedImages = await Promise.all(
            req.files.map(uploadSingleImage)
        );

        // Transform ImageKit responses into your Mongoose schema structure
        const imageData = uploadedImages.map(img => ({
            url: img.url,
            alt: img.name
        }));

        console.log("IMAGE DATA:", imageData);

        const product = await productmodel.create({
            title,
            description,
            seller: seller._id,

            // Your schema defines price as an array
            price: [{
                price_amount: Number(price_amount),
                price_currency: price_currency || "INR"
            }],

            // Your schema expects an array of objects
            images: imageData
        });

        return res.status(201).json({
            message: "Product created successfully",
            success: true,
            product
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Product creation failed",
            success: false
        });
    }
}
export async function getSellerProducts(req, res) {
    const seller=req.user
    const products = await productmodel.find({ seller: req.user._id })
    res.status(200).json({
        message:"product fetched successfully",
        success:true,
        products

})
}
