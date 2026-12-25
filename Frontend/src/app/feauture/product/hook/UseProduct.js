import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { createProduct, getSellerProducts } from '../services/product.services.js'
import { setCreateProduct } from '../state/product.slice.js'

export const useProduct = () => {
  const dispatch = useDispatch()

  const HandleCreateProduct = useCallback(async (formData) => {
    const response = await createProduct(formData)
    return response.product
  }, [])

  const HandleGetSellerProducts = useCallback(async () => {
    const response = await getSellerProducts()
    dispatch(setCreateProduct(response.products || []))
    return response.products || []
  }, [dispatch])

  return { HandleCreateProduct, HandleGetSellerProducts }
}
