const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Job = require('../models/Job');

const initDb = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blog-cms';

  try {
    await mongoose.connect(mongoURI);
    console.log('Successfully connected to MongoDB database.');

    // Seed default admin if not exists
    const adminEmail = 'admin@jobportal.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const newAdmin = new User({
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isPremium: 1,
        isVerified: 1
      });
      await newAdmin.save();
      console.log('Default admin account initialized in MongoDB: admin@jobportal.com / admin123');
    }

    // Seed mock jobs if database is empty
    const jobsCount = await Job.countDocuments();
    if (jobsCount === 0) {
      const mockJobs = [
        {
          title: 'Software Engineer - React Frontend',
          company: 'InnoTech Solutions',
          location: 'Bangalore, India (Hybrid)',
          type: 'Full-time',
          salary: '₹12,00,000 - ₹18,00,000 / year',
          description: 'We are seeking a talented React developer to build high-performance web applications. You will collaborate with design and product teams to deliver beautiful, user-centric responsive interfaces.',
          requirements: [
            '2+ years of professional React development experience.',
            'Strong proficiency in JavaScript, HTML5, CSS3, and ES6+ features.',
            'Familiarity with state management libraries (Redux, Context API).',
            'Experience with RESTful APIs integration.'
          ],
          isPremium: 0
        },
        {
          title: 'Remote Digital Marketing Specialist',
          company: 'Global Brands Agency',
          location: 'Delhi, India (Remote)',
          type: 'Contract',
          salary: '₹6,00,000 - ₹9,00,000 / year',
          description: 'Help scale our digital campaigns across SEO, PPC, and social media channels. You will manage digital performance campaigns and compile analytics reports for management.',
          requirements: [
            'Proven SEO/SEM experience managing search campaigns.',
            'Experience using Google Analytics, SEMRush, or similar tools.',
            'Excellent verbal and written communication skills.',
            'Ability to work independently in a remote layout.'
          ],
          isPremium: 0
        },
        {
          title: '[Premium] Staff AI/ML Research Scientist',
          company: 'FutureLabs AI',
          location: 'Mumbai, India (On-site)',
          type: 'Full-time',
          salary: '₹45,00,000 - ₹65,00,000 / year',
          description: 'Drive the next generation of Large Language Model fine-tuning and retrieval-augmented systems. You will lead research initiatives, train custom generative architectures, and publish research milestones.',
          requirements: [
            'Ph.D. or Master’s in Computer Science, AI, or Mathematics.',
            '4+ years researching Deep Learning, LLMs, or Transformers.',
            'Extensive hands-on expertise with PyTorch, CUDA, and HuggingFace pipelines.',
            'Published papers in major conferences (NeurIPS, ICML, CVPR) is a plus.'
          ],
          isPremium: 1
        },
        {
          title: '[Premium] Director of Cybersecurity Architecture',
          company: 'Fortress Finance Group',
          location: 'Hyderabad, India (Hybrid)',
          type: 'Full-time',
          salary: '₹38,00,000 - ₹50,00,000 / year',
          description: 'Formulate global security policies, audit fintech cloud structures, and protect multi-region payment systems from advanced threats. You will supervise threat assessment squads and implement modern zero-trust strategies.',
          requirements: [
            '8+ years in Cybersecurity Engineering or Enterprise Architecture.',
            'Expertise in cloud security architectures (AWS, Azure) and regulatory benchmarks (PCI-DSS, ISO 27001).',
            'Certifications like CISSP, CISM, or CCSP are highly preferred.',
            'Demonstrated experience handling incident response and disaster mitigation.'
          ],
          isPremium: 1
        }
      ];

      await Job.insertMany(mockJobs);
      console.log('Seeded 4 mock jobs (2 Regular, 2 Premium) into MongoDB.');
    }
  } catch (error) {
    console.error('Error during MongoDB connection/initialization:', error);
    process.exit(1);
  }
};

module.exports = { initDb };
