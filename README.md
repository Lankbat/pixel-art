# Pixel Art Generator

A modern web application for converting images into pixel art with customizable color palettes. Built with Rails 8.1 (beta), featuring user authentication, custom palette management, and advanced pixelation algorithms.

## Features

- **Image Upload & Pixelation**: Upload images and convert them to pixel art with adjustable pixel sizes
- **Custom Color Palettes**: Import color palettes from Lospec and other sites via URL
- **User Authentication**: Secure username/password authentication system
- **Save & Gallery**: Save your pixel art creations to your account
- **Advanced Pixelation**: Edge-preserving algorithm that maintains line art and borders
- **Color Quantization**: Apply custom palettes using Euclidean distance color matching
- **Responsive Design**: Works on desktop and mobile devices

## System Requirements

This application can run on:

- **Linux** (Ubuntu 20.04+, Debian 11+, Fedora 36+, etc.)
- **macOS** (12.0 Monterey or later)
- **Windows Subsystem for Linux (WSL 2)** (Recommended for Windows users)
- **Docker** (Alternative deployment method)

### Why WSL for Windows?

Native Windows installation is possible but **WSL 2 is strongly recommended** because:
- Better compatibility with Ruby gems (especially native extensions)
- Faster file system operations
- More reliable development environment
- Easier deployment preparation

## Prerequisites

Before installing, ensure you have:

### Required Software

- **Ruby 3.4.7** (exact version required)
- **Rails 8.1.0.rc1** (beta version)
- **SQLite 3** (version 3.8+)
- **Node.js** (not required - uses importmaps)
- **Git** (for version control)

### Optional (For Deployment)

- **Docker** (20.10+)
- **Kamal** (for production deployment)

## Installation

### Step 1: Install Ruby

#### On Ubuntu/Debian (Linux or WSL):

```bash
# Install dependencies
sudo apt update
sudo apt install -y build-essential libssl-dev libreadline-dev zlib1g-dev \
  libsqlite3-dev libyaml-dev libffi-dev git curl

# Install rbenv (Ruby version manager)
curl -fsSL https://github.com/rbenv/rbenv-installer/raw/HEAD/bin/rbenv-installer | bash

# Add rbenv to PATH
echo 'export PATH="$HOME/.rbenv/bin:$PATH"' >> ~/.bashrc
echo 'eval "$(rbenv init -)"' >> ~/.bashrc
source ~/.bashrc

# Install Ruby 3.4.7
rbenv install 3.4.7
rbenv global 3.4.7

# Verify installation
ruby -v  # Should show: ruby 3.4.7
```

#### On macOS:

```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Ruby using rbenv
brew install rbenv ruby-build

# Add rbenv to PATH
echo 'eval "$(rbenv init -)"' >> ~/.zshrc
source ~/.zshrc

# Install Ruby 3.4.7
rbenv install 3.4.7
rbenv global 3.4.7

# Verify installation
ruby -v  # Should show: ruby 3.4.7
```

### Step 2: Install SQLite

#### On Ubuntu/Debian:

```bash
sudo apt install -y sqlite3 libsqlite3-dev
```

#### On macOS:

```bash
brew install sqlite3
```

### Step 3: Install Bundler

```bash
gem install bundler
```

### Step 4: Clone the Repository

```bash
git clone https://github.com/yourusername/pixel_art_generator.git
cd pixel_art_generator
```

### Step 5: Install Dependencies

```bash
# Install Ruby gems
bundle install

# If you encounter nokogiri installation issues on Linux/WSL:
sudo apt install -y libxml2-dev libxslt1-dev
bundle install
```

### Step 6: Set Up the Database

```bash
# Create and migrate all databases (main, cache, queue, cable)
bin/rails db:create
bin/rails db:migrate

# Optional: Load seed data
bin/rails db:seed
```

### Step 7: Configure Environment

Create a master key file (if not present):

```bash
# Rails will prompt you to create one, or generate it:
EDITOR="nano" bin/rails credentials:edit
```

This creates `config/master.key` (keep this secure and **never commit it**).

### Step 8: Start the Development Server

```bash
bin/dev
```

The application will be available at: **http://localhost:3000**

## Configuration

### Database

The application uses **SQLite3** for all storage:
- **Main database**: User data, palettes, pixel art
- **Solid Cache**: Database-backed caching
- **Solid Queue**: Background job processing
- **Solid Cable**: WebSocket connections

Database configuration: `config/database.yml`

### Environment Variables

Optional environment variables:

```bash
# Job processing (default: runs in Puma process)
SOLID_QUEUE_IN_PUMA=true
JOB_CONCURRENCY=3

# Rails environment
RAILS_ENV=development  # or production

# Master key (for production)
RAILS_MASTER_KEY=your_master_key_here
```

### Custom Configuration

Edit `config/application.rb` or environment-specific files in `config/environments/`.

## Usage

### Creating an Account

1. Navigate to **http://localhost:3000/signup**
2. Enter a unique username
3. Create a password (minimum 6 characters)
4. Click "Sign Up"

### Converting Images to Pixel Art

1. **Log in** to your account
2. **Upload an image** (PNG, JPG, GIF up to 10MB)
3. **Adjust pixel size** using the slider (2-50px)
4. **Optional**: Apply a custom color palette
5. **Download** or **Save to Account**

### Managing Color Palettes

1. Click **"Palettes"** in the controls sidebar
2. Click **"Add New Palette"**
3. Enter a URL containing hex colors:
   - **Lospec**: `https://lospec.com/palette-list/sweetie-16`
   - **Coolors**: `https://coolors.co/palette/264653-2a9d8f-e9c46a`
   - Any webpage with hex color codes
4. The system extracts colors automatically
5. Click the **green checkmark** to apply a palette
6. Click the **red X** to delete a palette
7. Click the **dashed box** to clear the active palette

## Testing

```bash
# Run all tests
bin/rails test

# Run specific test file
bin/rails test test/models/user_test.rb

# Run system tests
bin/rails test:system

# Run linting
bin/rubocop

# Auto-fix linting issues
bin/rubocop -a

# Security scanning
bin/brakeman

# Check for vulnerable gems
bin/bundler-audit

# Run all CI checks
bin/ci
```

## Deployment

### Production Setup

1. **Set Production Credentials**:

```bash
EDITOR="nano" bin/rails credentials:edit --environment production
```

2. **Precompile Assets**:

```bash
bin/rails assets:precompile RAILS_ENV=production
```

3. **Set Master Key**:

Ensure `RAILS_MASTER_KEY` environment variable is set in production.

### Docker Deployment

```bash
# Build Docker image
docker build -t pixel_art_generator .

# Run container
docker run -d \
  -p 80:80 \
  -e RAILS_MASTER_KEY=your_master_key \
  --name pixel_art_generator \
  pixel_art_generator
```

### Kamal Deployment

The application is pre-configured for Kamal deployment:

```bash
# Install Kamal
gem install kamal

# Configure deployment
# Edit config/deploy.yml and .kamal/secrets

# Deploy to production
bin/kamal deploy

# Other Kamal commands
bin/kamal console      # Access Rails console
bin/kamal shell        # SSH into server
bin/kamal logs         # View logs
bin/kamal dbc          # Database console
```

See `config/deploy.yml` for deployment configuration.

## Architecture

### Backend Stack

- **Ruby 3.4.7**
- **Rails 8.1.0.rc1** (beta)
- **SQLite3** (all storage)
- **Solid Cache** (database-backed caching)
- **Solid Queue** (background jobs)
- **Solid Cable** (WebSockets)
- **bcrypt** (password hashing)
- **Nokogiri** (HTML parsing)

### Frontend Stack

- **Hotwire** (Turbo + Stimulus)
- **Import Maps** (no Node.js required)
- **Propshaft** (asset pipeline)
- **Vanilla JavaScript** (pixel art processing)
- **HTML5 Canvas API** (image rendering)

### Key Files

```
pixel_art_generator/
├── app/
│   ├── controllers/          # Request handling
│   │   ├── pixel_art_controller.rb
│   │   ├── palettes_controller.rb
│   │   ├── users_controller.rb
│   │   └── sessions_controller.rb
│   ├── models/               # Business logic
│   │   ├── user.rb
│   │   ├── palette.rb
│   │   └── pixel_art.rb
│   ├── services/             # Service objects
│   │   └── palette_extractor_service.rb
│   ├── views/                # HTML templates
│   ├── javascript/           # Frontend JS
│   │   ├── pixel_art.js      # Pixelation algorithm
│   │   └── palettes.js       # Palette management
│   └── assets/stylesheets/   # CSS
├── config/
│   ├── application.rb        # App configuration
│   ├── database.yml          # Database config
│   ├── routes.rb             # URL routing
│   └── deploy.yml            # Kamal deployment
├── db/
│   ├── migrate/              # Database migrations
│   └── schema.rb             # Database structure
├── bin/
│   ├── dev                   # Development server
│   ├── rails                 # Rails commands
│   └── kamal                 # Deployment
└── Dockerfile                # Container image
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)

# Or use a different port
bin/rails server -p 3001
```

### Database Locked

```bash
# Stop all Rails processes
pkill -f puma

# Remove lock files
rm -f tmp/pids/*.pid

# Restart
bin/dev
```

### Nokogiri Installation Fails

On Linux/WSL:

```bash
sudo apt install -y libxml2-dev libxslt1-dev pkg-config
bundle install
```

On macOS:

```bash
brew install libxml2 libxslt
bundle config build.nokogiri --use-system-libraries
bundle install
```

### bcrypt Installation Fails

```bash
# On Linux/WSL
sudo apt install -y build-essential

# On macOS
xcode-select --install

# Then reinstall
gem uninstall bcrypt
bundle install
```

### Assets Not Loading

```bash
# Precompile assets
bin/rails assets:precompile

# Clear asset cache
bin/rails tmp:clear
```

## Development

### Code Style

The project uses **rubocop-rails-omakase** (Rails omakase style guide):

```bash
# Check code style
bin/rubocop

# Auto-fix issues
bin/rubocop -a
```

Configuration: `.rubocop.yml`

### Database Management

```bash
# Create migration
bin/rails generate migration AddFieldToModel field:type

# Run migrations
bin/rails db:migrate

# Rollback last migration
bin/rails db:rollback

# Reset database (destructive!)
bin/rails db:reset
```

### Background Jobs

Jobs run in Puma by default (via Solid Queue):

```bash
# Check job status
bin/rails solid_queue:status

# Clear failed jobs
bin/rails solid_queue:clear_failed
```

### Rails Console

```bash
# Development console
bin/rails console

# Production console
bin/rails console -e production

# Sandbox mode (rolls back all changes)
bin/rails console --sandbox
```

## Security

### Best Practices Implemented

- ✅ Password hashing with bcrypt
- ✅ SQL injection protection (parameterized queries)
- ✅ CSRF protection (Rails default)
- ✅ Session-based authentication
- ✅ Secure password storage (never plain text)
- ✅ Input validation and sanitization
- ✅ File upload size limits
- ✅ Brakeman security scanning
- ✅ bundler-audit for CVE checking

### Security Scanning

```bash
# Static analysis
bin/brakeman

# Check for vulnerable gems
bin/bundler-audit

# Update gems
bundle update --conservative
```

## Performance

### Optimization Features

- Database-backed caching (Solid Cache)
- Asset pipeline with Propshaft
- Efficient pixelation algorithm (weighted averages)
- Color matching with Euclidean distance
- Responsive image sizing
- Sticky controls to reduce re-renders

### Benchmarking

```bash
# Rails benchmarking
bin/rails benchmark

# Memory profiling
bin/rails profile:memory

# Load testing (requires gem)
gem install benchmark-ips
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- Follow Rails conventions
- Write tests for new features
- Run `bin/rubocop -a` before committing
- Keep commits atomic and well-described
- Update documentation as needed

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For issues, questions, or contributions:

- **GitHub Issues**: [Report bugs or request features](https://github.com/yourusername/pixel_art_generator/issues)
- **Discussions**: [Ask questions or share ideas](https://github.com/yourusername/pixel_art_generator/discussions)

## Acknowledgments

- Built with [Ruby on Rails 8.1](https://rubyonrails.org/)
- Uses [Solid Queue](https://github.com/basecamp/solid_queue) for background jobs
- Palette extraction from [Lospec](https://lospec.com/)
- Inspired by pixel art communities worldwide

---

**Made with ❤️ by Cooper Beggs**
