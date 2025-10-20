# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Rails 8.1 (beta) application called **PixelArtGenerator**. It uses:
- Ruby 3.4.7
- SQLite3 as the database
- Solid Cache, Solid Queue, and Solid Cable (Rails' new solid adapters)
- Hotwire (Turbo + Stimulus) for the frontend
- Kamal for deployment
- Thruster for production serving

## Common Commands

### Development

```bash
# Install dependencies
bin/setup

# Start development server
bin/dev

# Rails console
bin/rails console

# Run migrations
bin/rails db:migrate

# Run seeds
bin/rails db:seed
```

### Testing

```bash
# Run all tests
bin/rails test

# Run system tests
bin/rails test:system

# Run a single test file
bin/rails test test/models/example_test.rb

# Run a specific test
bin/rails test test/models/example_test.rb:10
```

### Linting & Security

```bash
# Run RuboCop (uses rubocop-rails-omakase)
bin/rubocop

# Auto-fix RuboCop violations
bin/rubocop -a

# Run Brakeman (security scanner)
bin/brakeman

# Run bundler-audit (check for vulnerable gems)
bin/bundler-audit

# Run all CI checks
bin/ci
```

### Asset Management

```bash
# Precompile assets
bin/rails assets:precompile

# Pin/unpin JavaScript modules
bin/importmap pin <package>
bin/importmap unpin <package>
```

### Background Jobs

This app uses Solid Queue. In development, jobs run via Puma. Configure with:
- `SOLID_QUEUE_IN_PUMA=true` - Run jobs in the web process (default in this app)
- `JOB_CONCURRENCY=3` - Set number of job processes

### Deployment

```bash
# Deploy with Kamal
bin/kamal deploy

# Access production console
bin/kamal console

# Access production shell
bin/kamal shell

# View production logs
bin/kamal logs

# Access production database console
bin/kamal dbc
```

### Docker

```bash
# Build Docker image
docker build -t pixel_art_generator .

# Run Docker container
docker run -d -p 80:80 -e RAILS_MASTER_KEY=<value from config/master.key> --name pixel_art_generator pixel_art_generator
```

## Architecture Notes

### Rails 8.1 Solid Adapters

This application uses the new "Solid" trilogy for Rails 8:
- **Solid Cache**: Database-backed caching (replaces Redis/Memcached)
- **Solid Queue**: Database-backed job processing (replaces Sidekiq/Resque)
- **Solid Cable**: Database-backed Action Cable (replaces Redis for WebSockets)

All three use SQLite by default and have their schemas in `db/`:
- `db/cache_schema.rb`
- `db/queue_schema.rb`
- `db/cable_schema.rb`

### Autoloading

The app uses Zeitwerk autoloading. The `lib/` directory is autoloaded except for:
- `lib/assets/`
- `lib/tasks/`

Custom rake tasks go in `lib/tasks/*.rake`.

### Frontend Stack

- **Import maps** for JavaScript dependencies (no Node.js/npm required)
- **Propshaft** for asset pipeline (replaces Sprockets)
- **Hotwire** (Turbo + Stimulus) for reactive UI without heavy JavaScript
- JavaScript entry point: `app/javascript/application.js`
- Stylesheets in: `app/assets/stylesheets/`

### Code Style

The project uses **rubocop-rails-omakase**, which is the official Rails omakase style guide. It's opinionated and minimal configuration is needed. Configuration is in `.rubocop.yml`.

### Database

Uses SQLite3 (version 2.1+) for all environments. The database file location is configured in `config/database.yml`.

### Testing

- Uses Minitest (Rails default)
- System tests use Capybara + Selenium WebDriver
- Test helper: `test/test_helper.rb`
- System test base class: `test/application_system_test_case.rb`

### Security Tools

Three security tools are configured:
1. **Brakeman** - Static analysis for security vulnerabilities
2. **bundler-audit** - Audits gems for known CVEs (config in `config/bundler-audit.yml`)
3. The debug gem is restricted to development/test only

### Deployment Configuration

Kamal deployment is pre-configured:
- Config file: `config/deploy.yml`
- Secrets in: `.kamal/secrets`
- Uses Thruster as the production web server (exposed on port 80)
- Persistent volumes for storage
- Asset bridging between deployments to avoid 404s

## Important Files

- `config/application.rb` - Main application configuration, module name is `PixelArtGenerator`
- `config/routes.rb` - Route definitions
- `config/puma.rb` - Puma web server config
- `Dockerfile` - Production container image
- `bin/dev` - Development server script
- `bin/ci` - CI script that runs all checks
