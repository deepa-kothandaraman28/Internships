package com.example.ecommerce;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@SpringBootApplication
@RestController
public class EcommerceApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcommerceApplication.class, args);
    }

    // Product Model
    static class Product {
        private int id;
        private String name;
        private double price;

        public Product() {}

        public Product(int id, String name, double price) {
            this.id = id;
            this.name = name;
            this.price = price;
        }

        public int getId() {
            return id;
        }

        public void setId(int id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public double getPrice() {
            return price;
        }

        public void setPrice(double price) {
            this.price = price;
        }
    }

    // Order Model
    static class Order {
        private int orderId;
        private List<Product> products;
        private double total;

        public Order() {}

        public Order(int orderId, List<Product> products, double total) {
            this.orderId = orderId;
            this.products = products;
            this.total = total;
        }

        public int getOrderId() {
            return orderId;
        }

        public List<Product> getProducts() {
            return products;
        }

        public double getTotal() {
            return total;
        }
    }

    private final List<Product> products = new ArrayList<>();
    private final List<Product> cart = new ArrayList<>();
    private final List<Order> orders = new ArrayList<>();

    {
        products.add(new Product(1, "Laptop", 60000));
        products.add(new Product(2, "Mobile", 25000));
        products.add(new Product(3, "Headphones", 2000));
    }

    // View Products
    @GetMapping("/products")
    public List<Product> getProducts() {
        return products;
    }

    // Add Product (Admin)
    @PostMapping("/products")
    public String addProduct(@RequestBody Product product) {
        products.add(product);
        return "Product Added Successfully";
    }

    // Add To Cart
    @PostMapping("/cart/{id}")
    public String addToCart(@PathVariable int id) {

        for (Product p : products) {
            if (p.getId() == id) {
                cart.add(p);
                return p.getName() + " added to cart";
            }
        }

        return "Product Not Found";
    }

    // View Cart
    @GetMapping("/cart")
    public List<Product> viewCart() {
        return cart;
    }

    // Checkout
    @PostMapping("/checkout")
    public Order checkout() {

        double total = 0;

        for (Product p : cart) {
            total += p.getPrice();
        }

        Order order =
                new Order(orders.size() + 1,
                        new ArrayList<>(cart),
                        total);

        orders.add(order);
        cart.clear();

        return order;
    }

    // View Orders
    @GetMapping("/orders")
    public List<Order> getOrders() {
        return orders;
    }
}