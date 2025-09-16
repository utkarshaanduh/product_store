import pool from "../config/db.js";

const getProducts = async (req, res) => {
    try {
        const products = await pool.query(`
            SELECT * FROM products
            ORDER BY created_at DESC
        `)
        console.log({"fetched products": products.rows});
        res.status(200).json({
            success: true,
            data: products.rows
        })
    } catch (error) {
        console.log("Error in getproducts function" ,error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

const createProduct = async (req, res) => {

    const { name, image, price } = req.body;
        if (!name || !image || !price){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

    try {
        const newProduct = await pool.query(`
            INSERT INTO products (name, image, price)
            VALUES ($1, $2, $3)
            RETURNING * 
        `, [name, image, price])
        console.log({"new product created": newProduct.rows});
        res.status(201).json({
            success: true,
            data: newProduct.rows
        })
    } catch (error) {
        console.log("Error in createproduct function", error);
        res.status(400).json({
            success: false,
            message: "Internal server error"
        })
    }
}

const getProduct = async (req, res) => {

    const { id } = req.params;

    try {

        const product = await pool.query('SELECT * FROM products WHERE id = $1', [id]);

        if(product.rows.length === 0){
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            data: product.rows[0]
        })
    } catch (error) {
        console.log("Error in getproduct function", error);
        res.status(400).json({
            success: false,
            message: "Internal server error"
        })
    }
}

const updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, image, price } = req.body;
    
    try {
        // Check if product exists
        const existingProduct = await pool.query('SELECT * FROM products WHERE id = $1', [id]);

        if (existingProduct.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // dynamically update query 
        const updateFields = [];
        const values = [];
        let queryIndex = 1;

        if (name !== undefined) {
            updateFields.push(`name = $${queryIndex++}`);
            values.push(name);
        }
        if (image !== undefined) {
            updateFields.push(`image = $${queryIndex++}`);
            values.push(image);
        }
        if (price !== undefined) {
            updateFields.push(`price = $${queryIndex++}`);
            values.push(price);
        }

        values.push(id);

        const updatedProduct = await pool.query(`
            UPDATE products SET ${updateFields.join(', ')} WHERE id = $${queryIndex}
            RETURNING *
        `, values);

        res.status(200).json({
            success: true,
            data: updatedProduct.rows[0]
        });
    } catch (error) {
        console.log("Error in updateProduct function", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

const deleteProduct = async (req, res) => {
    const { id } = req.params;
    try{

        const product = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
        

        if(product.rows.length === 0){
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const deletedProduct = await pool.query(`
            DELETE FROM products
            WHERE id = $1
            RETURNING *
        `, [id])
        res.status(200).json({
            success: true,
            data: deletedProduct.rows[0]
        })

    }catch(error){
        console.log("Error in deleteProduct function", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export { getProducts, createProduct, getProduct, updateProduct, deleteProduct };