package com.example.blog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@SpringBootApplication
@RestController
public class BlogPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(BlogPlatformApplication.class, args);
    }

    // ==================== MODELS ====================

    static class User {
        private int id;
        private String username;
        private String password;

        public User() {}

        public User(int id, String username, String password) {
            this.id = id;
            this.username = username;
            this.password = password;
        }

        public int getId() {
            return id;
        }

        public String getUsername() {
            return username;
        }

        public String getPassword() {
            return password;
        }
    }

    static class Comment {
        private int id;
        private String username;
        private String content;

        public Comment() {}

        public Comment(int id, String username, String content) {
            this.id = id;
            this.username = username;
            this.content = content;
        }

        public int getId() {
            return id;
        }

        public String getUsername() {
            return username;
        }

        public String getContent() {
            return content;
        }
    }

    static class BlogPost {
        private int id;
        private String title;
        private String content;
        private String author;
        private List<Comment> comments = new ArrayList<>();

        public BlogPost() {}

        public BlogPost(int id, String title, String content, String author) {
            this.id = id;
            this.title = title;
            this.content = content;
            this.author = author;
        }

        public int getId() {
            return id;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }

        public String getAuthor() {
            return author;
        }

        public List<Comment> getComments() {
            return comments;
        }
    }

    // ==================== STORAGE ====================

    private final List<User> users = new ArrayList<>();
    private final List<BlogPost> posts = new ArrayList<>();

    // ==================== USER APIs ====================

    @PostMapping("/register")
    public String register(@RequestBody User user) {

        users.add(new User(
                users.size() + 1,
                user.getUsername(),
                user.getPassword()
        ));

        return "User Registered Successfully";
    }

    @PostMapping("/login")
    public String login(@RequestBody User user) {

        for (User u : users) {
            if (u.getUsername().equals(user.getUsername()) &&
                u.getPassword().equals(user.getPassword())) {
                return "Login Successful";
            }
        }

        return "Invalid Credentials";
    }

    // ==================== BLOG APIs ====================

    @PostMapping("/posts")
    public String createPost(@RequestBody BlogPost post) {

        BlogPost newPost = new BlogPost(
                posts.size() + 1,
                post.getTitle(),
                post.getContent(),
                post.getAuthor()
        );

        posts.add(newPost);

        return "Post Created Successfully";
    }

    @GetMapping("/posts")
    public List<BlogPost> getAllPosts() {
        return posts;
    }

    @PutMapping("/posts/{id}")
    public String updatePost(
            @PathVariable int id,
            @RequestBody BlogPost updatedPost) {

        for (BlogPost post : posts) {

            if (post.getId() == id) {
                post.setTitle(updatedPost.getTitle());
                post.setContent(updatedPost.getContent());
                return "Post Updated Successfully";
            }
        }

        return "Post Not Found";
    }

    @DeleteMapping("/posts/{id}")
    public String deletePost(@PathVariable int id) {

        Iterator<BlogPost> iterator = posts.iterator();

        while (iterator.hasNext()) {

            BlogPost post = iterator.next();

            if (post.getId() == id) {
                iterator.remove();
                return "Post Deleted Successfully";
            }
        }

        return "Post Not Found";
    }

    // ==================== COMMENT APIs ====================

    @PostMapping("/posts/{postId}/comments")
    public String addComment(
            @PathVariable int postId,
            @RequestBody Comment comment) {

        for (BlogPost post : posts) {

            if (post.getId() == postId) {

                post.getComments().add(
                        new Comment(
                                post.getComments().size() + 1,
                                comment.getUsername(),
                                comment.getContent()
                        )
                );

                return "Comment Added Successfully";
            }
        }

        return "Post Not Found";
    }

    @GetMapping("/posts/{postId}/comments")
    public List<Comment> getComments(@PathVariable int postId) {

        for (BlogPost post : posts) {

            if (post.getId() == postId) {
                return post.getComments();
            }
        }

        return new ArrayList<>();
    }
}