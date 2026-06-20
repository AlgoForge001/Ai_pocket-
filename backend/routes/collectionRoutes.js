const express = require("express");
const router = express.Router();
const {
    getAllCollections,
    createCollection,
    updateCollection,
    deleteCollection,
} = require("../controllers/collectionController");

router.get("/collections", getAllCollections);
router.post("/collections", createCollection);
router.put("/collections/:id", updateCollection);
router.delete("/collections/:id", deleteCollection);

module.exports = router;
