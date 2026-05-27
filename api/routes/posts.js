const express = require('express');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @desc    Get all blog posts
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, tag, authorId } = req.query;
    let query = {};

    // Filter by author
    if (authorId) {
      query.author = authorId;
    }

    // Filter by tag
    if (tag) {
      query.tags = tag;
    }

    // Filter by search string
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const posts = await Post.find(query)
      .populate('author', 'username email avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    console.error('Fetch posts error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching posts' });
  }
});

// @desc    Get single blog post details
// @route   GET /api/posts/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username email avatar');
    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true, post });
  } catch (error) {
    console.error('Fetch single post error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.status(500).json({ success: false, message: 'Server error fetching post' });
  }
});

// @desc    Create a blog post
// @route   POST /api/posts
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, content, coverImage, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Please provide title and content' });
    }

    // Standardize tags to array of trimmed lowercase strings
    let tagsArray = [];
    if (tags) {
      if (Array.isArray(tags)) {
        tagsArray = tags.map(t => t.trim().toLowerCase()).filter(t => t);
      } else if (typeof tags === 'string') {
        tagsArray = tags.split(',').map(t => t.trim().toLowerCase()).filter(t => t);
      }
    }

    const post = await Post.create({
      title,
      content,
      coverImage: coverImage || '',
      tags: tagsArray,
      author: req.user._id
    });

    res.status(201).json({ success: true, post });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error creating post' });
  }
});

// @desc    Update a blog post
// @route   PUT /api/posts/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    // Verify ownership
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: You can only edit your own posts' });
    }

    const { title, content, coverImage, tags } = req.body;

    let tagsArray = post.tags;
    if (tags !== undefined) {
      if (Array.isArray(tags)) {
        tagsArray = tags.map(t => t.trim().toLowerCase()).filter(t => t);
      } else if (typeof tags === 'string') {
        tagsArray = tags.split(',').map(t => t.trim().toLowerCase()).filter(t => t);
      }
    }

    post.title = title || post.title;
    post.content = content || post.content;
    post.coverImage = coverImage !== undefined ? coverImage : post.coverImage;
    post.tags = tagsArray;

    const updatedPost = await post.save();
    
    // Populate author before returning
    const populatedPost = await updatedPost.populate('author', 'username email avatar');

    res.json({ success: true, post: populatedPost });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ success: false, message: 'Server error updating post' });
  }
});

// @desc    Delete a blog post & cascade delete its comments
// @route   DELETE /api/posts/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    // Verify ownership
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: You can only delete your own posts' });
    }

    // Remove post
    await Post.findByIdAndDelete(req.params.id);

    // Cascade delete comments belonging to this post
    await Comment.deleteMany({ post: req.params.id });

    res.json({ success: true, message: 'Blog post and associated comments deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting post' });
  }
});

module.exports = router;
