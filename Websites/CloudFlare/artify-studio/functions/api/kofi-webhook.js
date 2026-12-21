import catalog from '../../src/data/kofi-products.json';
import { indexProducts, receiveOrder } from '../../src/utils/kofi-webhook.js';

const products = indexProducts(catalog);
export const onRequest = context => receiveOrder(context, products);
