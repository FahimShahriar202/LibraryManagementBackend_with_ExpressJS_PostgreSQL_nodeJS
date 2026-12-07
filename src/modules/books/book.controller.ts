import type { RequestHandler } from "express";
import { bookService } from "./book.service";


const createBook: RequestHandler = async (req, res, next) => {

    try {

        const result = await bookService.createBook(req.body);

        res.status(201).json({
            message: "Book Created Successfully",
            data: result
        });

    } catch (error: unknown) {

        console.log(error);

        res.status(500).json({
            message: "Error, Something went wrong !!!",
            data: error instanceof Error ? error.message : "Unknown error"
        });

    }
};






const getBooks: RequestHandler = async (req, res, next) => {

    try {

        const result = await bookService.getBooks(req.query.search as string);

        res.status(201).json({
            message: "Book Retrieved Successfully",
            data: result
        });

    } catch (error: unknown) {

        console.log(error);

        res.status(500).json({
            message: "Error, Something went wrong !!!",
            data: error instanceof Error ? error.message : "Unknown error"
        });

    }
};


const updateBook: RequestHandler = async (req, res) => {

    try {
        const id = req.params.id;

        const result = await bookService.updateBook(id as string, req.body);

        res.status(201).json({
            message: "Book Updated Successfully",
            data: result
        });

    } catch (error: unknown) {

        console.log(error);

        res.status(500).json({
            message: "Error, Something went wrong !!!",
            data: error instanceof Error ? error.message : "Unknown error"
        });

    }
};

//delete
const deleteBook: RequestHandler = async (req, res) => {

    try {
        const id = req.params.id;

        const result = await bookService.deleteBook(id as string);

        res.status(201).json({
            message: "Book Deleted Successfully",
            data: result
        });

    } catch (error: unknown) {

        console.log(error);

        res.status(500).json({
            message: "Error, Something went wrong !!!",
            data: error instanceof Error ? error.message : "Unknown error"
        });

    }
};



export const bookController = {createBook, getBooks, updateBook, deleteBook};
