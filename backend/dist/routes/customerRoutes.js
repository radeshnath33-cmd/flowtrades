"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const customerController_1 = require("../controllers/customerController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateJwt);
// Admin, Sales, Accounts can view customers
router.get('/', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'ACCOUNTS']), customerController_1.getCustomers);
router.get('/:id', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'ACCOUNTS']), customerController_1.getCustomerById);
// Admin and Sales can create/edit customers
router.post('/', (0, auth_1.requireRole)(['ADMIN', 'SALES']), customerController_1.createCustomer);
router.put('/:id', (0, auth_1.requireRole)(['ADMIN', 'SALES']), customerController_1.updateCustomer);
// Admin only can delete customer
router.delete('/:id', (0, auth_1.requireRole)(['ADMIN']), customerController_1.deleteCustomer);
exports.default = router;
