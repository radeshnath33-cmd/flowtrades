"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const productController_1 = require("../controllers/productController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateJwt);
// Admin, Sales, Warehouse can view products
router.get('/', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'WAREHOUSE']), productController_1.getProducts);
router.get('/:id', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'WAREHOUSE']), productController_1.getProductById);
// Admin and Warehouse can create/edit products
router.post('/', (0, auth_1.requireRole)(['ADMIN', 'WAREHOUSE']), productController_1.createProduct);
router.put('/:id', (0, auth_1.requireRole)(['ADMIN', 'WAREHOUSE']), productController_1.updateProduct);
exports.default = router;
