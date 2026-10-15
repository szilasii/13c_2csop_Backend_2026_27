import type { Request, Response } from "express"
import datas  from "../../data/datas.ts"
import { Product, ProductManager, type IProduct } from "./product.ts"


let data = datas

export const getProducts = (req: Request, res: Response) => {
    const products = new ProductManager(data,(updatedData) =>{data = updatedData.allProductsData})
    res.json(products.allProductsData)
}

export const createProduct = (req: Request, res: Response) => {
    const newProduct: Product = new Product(req.body)
    const products: ProductManager = new ProductManager(data,(updatedData) =>{data = updatedData.allProductsData})
    const product: Product | boolean = products.addProduct(newProduct)
    if (!product) {
        return res.status(400).json({ message: "Product could not be created" })
    }

    res.json({ message: "Product created", product: newProduct.toJSON() })
}
export const updateProduct = (req: Request, res: Response) => {
    const { id } = req.params
    const updatedData: IProduct = req.body
    const products: ProductManager = new ProductManager(data,(updatedData) =>{data = updatedData.allProductsData})

    if (!checkRequiredfields(updatedData, new Product().toJSON())) {
        res.status(400).json({ message: "Missing required fields" })
        return
    }
    const product: Product | boolean = products.updateProduct(parseInt(id as string), updatedData)
    if (!product) {
        const createdProduct = products.addProduct(updatedData)
        if (!createdProduct) {
            return res.status(400).json({ message: "Product could not be created" })
        }
        return res.status(201).json({ message: "Product created", product: createdProduct })
    }
    res.status(200).json({ message: "Product updated", product: (product as Product).toJSON() })
}
export const deleteProduct = (req: Request, res: Response) => {
    const { id } = req.params
    const products: ProductManager = new ProductManager(data,(updatedData) =>{data = [...updatedData.allProductsData]})
   
    const deleted: boolean = products.deleteProduct(parseInt(id as string))
    if (!deleted) {
        return res.status(404).json({ message: "Product not found" })
    }
     console.log(data)
    res.status(204).send()
}
export const getProductById = (req: Request, res: Response) => {
    const { id } = req.params
    const products = new ProductManager(data,(updatedData) =>{data = updatedData.allProductsData})
    const product: Product | undefined = products.getProductById(parseInt(id as string))
    if (!product) {
        return res.status(404).json({ message: "Product not found" })
    }

    res.json(product.toJSON())
}
export const patchProduct = (req: Request, res: Response) => {
    const { id } = req.params
    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
        return res.status(400).json({ message: "Invalid request body" })
    }
    const products: ProductManager = new ProductManager(data,(updatedData) =>{data = updatedData.allProductsData})
    const updated = products.updateProduct(parseInt(id as string), req.body)
    if (!updated) {
        return res.status(404).json({ message: "Product not found or could not be updated" })
    }
    res.status(200).json({ message: "Product updated", product: products.getProductById(parseInt(id as string))?.toJSON() })

}

const checkRequiredfields = (body: IProduct, product: IProduct): boolean => {

    if (!body || typeof body !== 'object') {
        return false
    }
    const requiredFields = Object.keys(product).filter(key => key !== 'id');
    return requiredFields.every(field => body.hasOwnProperty(field));
}