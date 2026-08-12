"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const challanController_1 = require("../controllers/challanController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateJwt);
// All roles can view challans
router.get('/', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), challanController_1.getChallans);
router.get('/:id', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), challanController_1.getChallanById);
// Admin and Sales can create draft challans
router.post('/', (0, auth_1.requireRole)(['ADMIN', 'SALES']), challanController_1.createChallan);
// Admin, Sales, Accounts can confirm challans (triggers stock deduction)
router.post('/:id/confirm', (0, auth_1.requireRole)(['ADMIN', 'SALES', 'ACCOUNTS']), challanController_1.confirmChallan);
// Admin and Sales can cancel challans
router.post('/:id/cancel', (0, auth_1.requireRole)(['ADMIN', 'SALES']), challanController_1.cancelChallan);
exports.default = router;
