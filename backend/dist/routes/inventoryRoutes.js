"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inventoryController_1 = require("../controllers/inventoryController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateJwt);
// Admin and Warehouse can view stock movements and perform Stock IN
router.get('/movements', (0, auth_1.requireRole)(['ADMIN', 'WAREHOUSE']), inventoryController_1.getStockMovements);
router.post('/stock-in', (0, auth_1.requireRole)(['ADMIN', 'WAREHOUSE']), inventoryController_1.addStockIn);
exports.default = router;
