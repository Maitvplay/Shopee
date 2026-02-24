-- Function to decrement product stock when an order item is created
CREATE OR REPLACE FUNCTION decrement_product_stock()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the stock in the products table
  UPDATE products
  SET stock = stock - NEW.quantity
  WHERE id = NEW.product_id;
  
  -- Prevent stock from going negative (optional safety check, but good practice)
  -- If you want the transaction to fail when stock is insufficient, uncomment the following lines:
  -- IF (SELECT stock FROM products WHERE id = NEW.product_id) < 0 THEN
  --   RAISE EXCEPTION 'Not enough stock for product %', NEW.product_id;
  -- END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the decrement function after inserting into order_items
DROP TRIGGER IF EXISTS reduce_stock_on_order ON order_items;
CREATE TRIGGER reduce_stock_on_order
AFTER INSERT ON order_items
FOR EACH ROW
EXECUTE FUNCTION decrement_product_stock();


-- Function to restore product stock if an order is cancelled
CREATE OR REPLACE FUNCTION restore_product_stock_on_cancel()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if the status is being changed to 'cancelled'
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    -- Restore the stock for all items in that order
    UPDATE products
    SET stock = stock + oi.quantity
    FROM order_items oi
    WHERE products.id = oi.product_id AND oi.order_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the restore function after order status is updated to cancelled
DROP TRIGGER IF EXISTS restore_stock_on_cancel_order ON orders;
CREATE TRIGGER restore_stock_on_cancel_order
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION restore_product_stock_on_cancel();
