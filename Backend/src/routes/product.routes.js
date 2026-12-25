import {Router} from 'express';
import { authenticateSeller } from '../middleware/product.middleware.js';
import { CreateProduct,getSellerProducts } from '../controllers/product.controller.js';
import { ValidationCreateProduct} from '../validator/product.validator.js'
import multer from 'multer';
const ProductRouter =Router();


const upload = multer({ 
storage: multer.memoryStorage(),
limits: { fileSize: 5 * 1024 * 1024 } // Limit file size to 5MB)
});
ProductRouter.post("/", authenticateSeller, upload.array("images", 7), ValidationCreateProduct, CreateProduct)
ProductRouter.get("/seller",authenticateSeller,getSellerProducts)
export default ProductRouter;