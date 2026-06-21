import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
   {
      name: {
         type: String,
         required: [true, 'Product name is required'],
         trim: true,
      },

      slug: {
         type: String,
         required: true,
         unique: true,
         trim: true,
      },

      description: {
         type: String,
         required: [true, 'Description is required'],
      },

      price: {
         type: Number,
         required: [true, 'Price is required'],
         min: [0, 'Price cannot be negative'],
      },

      compareAtPrice: {
         type: Number,
         default: null,
      },

      images: [
         {
            type: String,
         },
      ],

      category: {
         type: String,
         enum: ['men', 'women', 'kids', 'accessories'],
         required: [true, 'Category is required'],
      },

      

      sizes: [
         {
            size: {
               type: String,
               enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
               required: true,
            },

            stock: {
               type: Number,
               default: 0,
               min: 0,
            },
         },
      ],

      colors: [
         {
            name: {
               type: String,
               required: true,
            },

         
            hex: {
               type: String,
               required: true,
            },
         },
      ],

      reviews: [
         {
            user: {
               type: mongoose.Schema.Types.ObjectId,
               ref: 'User',
               required: true,
            },

            rating: {
               type: Number,
               required: true,
               min: 1,
               max: 5,
            },

            comment: {
               type: String,
               required: true,
            },

            createdAt: {
               type: Date,
               default: Date.now,
            },
         },
      ],

      isActive: {
         type: Boolean,
         default: true,
      },
   },

   {
      timestamps: true,
   }
);

const Product = mongoose.model('Product', productSchema);

export default Product;