import express from "express";
import { type Request, type Response, type NextFunction } from 'express';

const app = express();

// middleware for authentication check