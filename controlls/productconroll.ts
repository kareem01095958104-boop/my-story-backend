import product from '../models/productmodel';
import type { AsyncController } from '../services/express';


//////////add product////////////////////
export const addproduct: AsyncController = async (req, res) => {

     try {
        const { name, slug, description, price, category, images , sizes , colors , reviews} = req.body;

        if (!name || !slug || !description || !price || !category || !images) {
          return res.status(400).json({ message: 'All fields are required' });
        }
    
        const findProduct = await product.findOne({ slug });
        if (findProduct) {
          return res.status(400).json({ message: 'Product with this slug already exists' });
        }
    
       
        const user = new product({ name, slug, description, price, category, images ,sizes, colors, reviews});
        await user.save();
    
        return res.status(201).json({ message: 'Product added successfully' });
      } catch (error) {
        console.error('Error adding product:', error);
        return res.status(500).json({ message: 'Error adding product' });
      }



};


//////////add product////////////////////



/////////////update product////////////////////
export const updateproduct: AsyncController = async (req, res) => {
     try {
        const { id } = req.params;
        const { name, slug, description, price, category, images , sizes , colors , reviews} = req.body;
        const findProduct = await product.findById(id);
        if (!findProduct) {
          return res.status(404).json({ message: 'Product not found' });  
        } else {
          findProduct.name = name || findProduct.name;
          findProduct.slug = slug || findProduct.slug;
          findProduct.description = description || findProduct.description;
          findProduct.price = price || findProduct.price;
          findProduct.category = category || findProduct.category;
          findProduct.images = images || findProduct.images;
          findProduct.sizes = sizes || findProduct.sizes;
          findProduct.colors = colors || findProduct.colors;
          findProduct.reviews = reviews || findProduct.reviews;
          await findProduct.save();
          return res.status(200).json({ message: 'Product updated successfully' });
        }
      } catch (error) {
        console.error('Error updating product:', error);
        return res.status(500).json({ message: 'Error updating product' });
      }
};

/////////////update product//////////////////// 


















/////////////delete product////////////////////
export const deleteproduct: AsyncController = async (req, res) => {

     try {
        const { id } = req.params;
        const findProduct = await product.findById(id);
        if (!findProduct) {
          return res.status(404).json({ message: 'Product not found' });
        } else {
          await product.findByIdAndDelete(id);
          return res.status(200).json({ message: 'Product deleted successfully' });
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        return res.status(500).json({ message: 'Error deleting product' });
      }
};

/////////////delete product////////////////////




//////////////////////get product////////////////////
export const getproduct: AsyncController = async (req, res) => {
  
   try {

      const {
         category,
         search,
         sort,
         page = '1',
         limit = '10',
      } = req.query;

      const query: any = {};

      // search
      if (search) {

         query.name = {
            $regex: search,
            $options: 'i',
         };

      }

      // category
      if (category) {
         query.category = category;
      }

      // base query
      let mongoQuery = product.find(query);

      // sorting
      if (sort) {
         mongoQuery = mongoQuery.sort(sort as string);
      }

      // pagination
      const pageNumber = Number(page);
      const limitNumber = Number(limit);

      const skip =
         (pageNumber - 1) * limitNumber;

      mongoQuery = mongoQuery
         .skip(skip)
         .limit(limitNumber);

      const products = await mongoQuery;

      res.status(200).json(products);

   } catch (error) {

      res.status(500).json({
         message: 'Server Error',
      });

   }

};



//////////////////////get product////////////////////






