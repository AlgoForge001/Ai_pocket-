const Collection = require("../model/collection");

// GET /api/collections
const getAllCollections = async (req, res) => {
    try {
        const collections = await Collection.find()
            .populate("ideas")
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            count: collections.length,
            collections,
        });
    } catch (error) {
        console.error("[GET COLLECTIONS] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });
    }
};

// POST /api/collections
const createCollection = async (req, res) => {
    try {
        const { name, description, ideas } = req.body;
        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Collection name is required",
            });
        }

        const collection = new Collection({
            name,
            description: description || "",
            ideas: ideas || [],
        });

        await collection.save();

        return res.status(201).json({
            success: true,
            message: "Collection created successfully",
            collection,
        });
    } catch (error) {
        console.error("[CREATE COLLECTION] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during creation",
            error: error.message,
        });
    }
};

// PUT /api/collections/:id
const updateCollection = async (req, res) => {
    try {
        const { name, description, ideas, action, ideaId } = req.body;
        const collection = await Collection.findById(req.params.id);

        if (!collection) {
            return res.status(404).json({
                success: false,
                message: "Collection not found",
            });
        }

        if (name !== undefined) collection.name = name;
        if (description !== undefined) collection.description = description;
        if (ideas !== undefined) collection.ideas = ideas;

        // Custom action for easy front-end usage (add or remove single idea reference)
        if (action && ideaId) {
            if (action === "add") {
                if (!collection.ideas.includes(ideaId)) {
                    collection.ideas.push(ideaId);
                }
            } else if (action === "remove") {
                collection.ideas = collection.ideas.filter(
                    (id) => id.toString() !== ideaId
                );
            }
        }

        await collection.save();
        const updatedCollection = await Collection.findById(req.params.id).populate("ideas");

        return res.json({
            success: true,
            message: "Collection updated successfully",
            collection: updatedCollection,
        });
    } catch (error) {
        console.error("[UPDATE COLLECTION] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during update",
            error: error.message,
        });
    }
};

// DELETE /api/collections/:id
const deleteCollection = async (req, res) => {
    try {
        const collection = await Collection.findById(req.params.id);

        if (!collection) {
            return res.status(404).json({
                success: false,
                message: "Collection not found",
            });
        }

        await Collection.findByIdAndDelete(req.params.id);

        return res.json({
            success: true,
            message: `Deleted collection: "${collection.name}"`,
        });
    } catch (error) {
        console.error("[DELETE COLLECTION] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });
    }
};

module.exports = {
    getAllCollections,
    createCollection,
    updateCollection,
    deleteCollection,
};
