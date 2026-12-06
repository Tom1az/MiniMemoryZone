import express from "express";
import { schemas, validateBody, validateParams } from "../utils/validator.js";

import cartController from "../controllers/cart.js";

const router = express.Router();

router.route("/").get(cartController.myCart);

router
  .route("/items")
  .post(
    validateParams(schemas.idSchema),
    validateBody(schemas.cartItemSchema),
    cartController.addItem,
  );

router
  .route("/items/:cartItemId")
  .patch(
    validateParams(schemas.idSchema, "cartItemId"),
    validateBody(schemas.updateCartItemSchema),
    cartController.updateQuantity,
  )
  .delete(
    validateParams(schemas.idSchema, "cartItemId"),
    cartController.removeItem,
  );

export default router;
