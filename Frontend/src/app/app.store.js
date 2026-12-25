import { configureStore } from "@reduxjs/toolkit";
import authReducer from '../app/feauture/auth/state/auth.slice.js'
import productReducer from '../app/feauture/product/state/product.slice.js'
export const store=configureStore({
    reducer:{
        auth:authReducer,
        product:productReducer
    },

    
})

export default store
