import {createSlice} from '@reduxjs/toolkit'
const productSlice=createSlice({
    name:"product",
    initialState:{
        createProduct:[]
    },
    reducers:{
        setCreateProduct:(state,action)=>{
            state.createProduct=action.payload
        }
    }
})
export const {setCreateProduct}=productSlice.actions
export default productSlice.reducer