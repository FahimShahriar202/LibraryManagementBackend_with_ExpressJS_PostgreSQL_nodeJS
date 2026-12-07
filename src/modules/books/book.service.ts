import { pool } from "../../config/db";
import type { IBook } from "./book.interface";

//createBook-> payload lagbe
const createBook = async(payload: IBook)=>{
    const {title, description,author,isbn, total_copies, available_copies} = payload;

    const result = await pool.query(`INSERT INTO books (title, description,author,isbn, total_copies, available_copies) VALUES ($1, $2,$3,$4,$5,$6) RETURNING *`, [title, description,author,isbn, total_copies, available_copies]);

    return result.rows[0];

};



//getbooks-> ki diye search disi oita lagbe
const getBooks = async(search: string)=>{
    // If no search value is provided, it returns all books.

    //If a search value is provided, it returns only the books whose title or description contains that search value.

    let sql = `SELECT * FROM books`;
    let params: any[] = [];
    
    //search using title/description
    if (search){
        sql = `SELECT * FROM books WHERE title ILIKE $1 OR description ILIKE $1`;
        params = [`%${search}%`];
    }
    
    const result = await pool.query(sql, params);

    return result.rows;
};

//updateBooks-> id, payload lagbe
    const updateBook = async(id: string, payload: Partial<IBook>)=>{
        const {title, description,author,isbn, total_copies, available_copies} = payload;

        const result = await pool.query(`UPDATE books
            SET 
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            author = COALESCE($3, author),
            isbn = COALESCE($4, isbn),
            total_copies = COALESCE($5, total_copies),
            available_copies = COALESCE($6, available_copies)

            WHERE id = $7 RETURNING *`,
        [
            title?? null,
            description?? null,
            author?? null,
            isbn?? null,
            total_copies?? null,
            available_copies?? null,
            id
           
        ]);

        return result.rows[0];
};


//Delete-> id
const deleteBook = async(id: string)=>{
    const result = await pool.query(`
        DELETE from books WHERE id = $1`, [id]);

    return result.rows;
}




export const bookService = {createBook, getBooks, updateBook, deleteBook};