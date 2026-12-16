const con=require("../config/db");


async function getAllProducts(){
    const [rows]=await con.promise().query(
         `SELECT 
            p.id,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.status,
            p.created_at,
            p.updated_at,
            c.id AS category_id,
            c.name AS category_name
        FROM products p
        JOIN categories c
            ON p.category_id = c.id`
    );
return rows;
    
}


async function getProductsById(id){
    const [rows]=await con.promise().query(
        `select 
        p.id,
        p.name,
        p.description,
        p.price,
        p.stock,
        p.image_url,
        p.status,
        p.created_at,
        p.updated_at,
        c.id as category_id,
        c.name as category_name
        from products p
        join categories c
        on p.category_id=c.id
        where p.id=?`,
        [id]
    );
    return rows[0];
}


//post

async function createProduct(productData){
    const{
        category_id,
        name,
        description,
        price,
        stock,
        image_url
    }=productData;
    const [result]=await con.promise().query(
        `insert into products (category_id,name,description,price,stock,image_url)
        values(?,?,?,?,?,?)`,
        [
            category_id,
            name,
            description,
            price,
            stock,
            image_url
        ]
    );
    return result.insertId;
}

async function updateProduct(id,productData){
    const{
        category_id,
        name,
        description,
        price,
        stock,
        image_url
    }=productData;
    const [result]=await con.promise().query(
        `update products set category_id=?,
        name=?,
        description=?,
        price=?,
        stock=?,
        image_url=?
        where id=?`,
        [
            category_id,
            name,
            description,
            price,
            stock,
            image_url,
            id
        ]
    );
    return result;
}

async function deleteProduct(id){
    const [result]=await con.promise().query(
        `delete from products where id=?`,[id]
    );
    return result;
}




async function searchProducts(keyword) {
    const searchTerm = `%${keyword}%`;

    const [rows] = await con.promise().query(
        `SELECT
            p.id,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.status,
            p.created_at,
            p.updated_at,
            c.id AS category_id,
            c.name AS category_name
        FROM products p
        JOIN categories c
            ON p.category_id = c.id
        WHERE p.name LIKE ?
           OR p.description LIKE ?
           OR c.name LIKE ?`,
        [searchTerm, searchTerm, searchTerm]
    );

    return rows;
}



async function getFilteredProducts(filters) {
    const {
        category_id,
        minPrice,
        maxPrice,
        inStock,
        sort
    } = filters;

    let query = `
        SELECT
            p.id,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.status,
            p.created_at,
            p.updated_at,
            c.id AS category_id,
            c.name AS category_name
        FROM products p
        JOIN categories c
            ON p.category_id = c.id
        WHERE 1=1
    `;

    const values = [];

    if (category_id) {
        query += " AND p.category_id = ?";
        values.push(category_id);
    }

    if (minPrice !== undefined) {
        query += " AND p.price >= ?";
        values.push(minPrice);
    }

    if (maxPrice !== undefined) {
        query += " AND p.price <= ?";
        values.push(maxPrice);
    }

    if (inStock === "true") {
        query += " AND p.stock > 0";
    }

    if (inStock === "false") {
        query += " AND p.stock = 0";
    }

    if (sort === "price_asc") {
        query += " ORDER BY p.price ASC";
    } else if (sort === "price_desc") {
        query += " ORDER BY p.price DESC";
    } else if (sort === "newest") {
        query += " ORDER BY p.created_at DESC";
    }

    const [rows] = await con.promise().query(query, values);

    return rows;
}


async function getPaginatedProducts(limit, offset) {
    const [rows] = await con.promise().query(
        `SELECT
            p.id,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.status,
            p.created_at,
            p.updated_at,
            c.id AS category_id,
            c.name AS category_name
        FROM products p
        JOIN categories c
            ON p.category_id = c.id
        ORDER BY p.id DESC
        LIMIT ? OFFSET ?`,
        [limit, offset]
    );

    return rows;
}

async function getProductsCount() {
    const [rows] = await con.promise().query(
        "SELECT COUNT(*) AS total FROM products"
    );

    return rows[0].total;
}


module.exports={
    getAllProducts,
    getProductsById,
    createProduct,
    updateProduct,
    deleteProduct,searchProducts,
    getFilteredProducts,
    getPaginatedProducts,
    getProductsCount
};