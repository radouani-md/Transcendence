*This project has been created as part of the 42 curriculum by mradouan, ylagzoul, abdouahi, hajel-ho.*

# FanZone (Touchline)

A social platform for football fans and clubs.

## Table of contents

- [Description](#description)
- [Instructions](#instructions)
- [Team information](#team-information)
- [Project management](#project-management)
- [Technical stack](#technical-stack)
- [Architecture](#architecture)
- [Database schema](#database-schema)
- [Features list](#features-list)
- [Modules](#modules)
- [Individual contributions](#individual-contributions)
- [Public API](#public-api)
- [Browser support](#browser-support)
- [Known limitations](#known-limitations)
- [Resources](#resources)

## Description

**FanZone** (project name: *Touchline*) brings football fans and clubs together in one web application. Its goal is to replace the many separate apps a fan uses today: one to follow clubs, one to chat, one to buy items, one to get tickets and one to check results.

There are three types of accounts:

| Role | What it can do |
|---|---|
| **Fan** | Follow clubs and fans, like and comment on posts, chat, buy and sell items, buy match tickets |
| **Club** | Everything social, plus publish photo and video posts and put match tickets on sale |
| **Admin** | Manage users: list, create, edit and delete them |

### Key features

- Feed with photo and video posts, likes and comments
- Private chat in real time, with online status and read receipts
- User profiles with avatar, cover, photos and a follow system
- Marketplace, also available through a public API with API keys
- Match tickets with a signed QR code
- Football matches and league standings
- Two-factor authentication and password reset by email
- English, French and Arabic, with a right-to-left layout for Arabic

## Instructions

### Prerequisites

| Tool | Version | Why |
|---|---|---|
| Docker | 24 or newer (developed with 29.10) | Runs every service |
| Docker Compose | v2 or newer (developed with v5.8) | Starts all containers with one command |
| Make | any | Shortcuts for the Docker commands |
| OpenSSL | any | Creates the HTTPS certificate and the secrets |
| Google Chrome, Firefox or Brave | latest stable | See [Browser support](#browser-support) |

You also need a free API key from [football-data.org](https://www.football-data.org/client/register) for the matches and standings pages. Node.js and PostgreSQL are **not** needed on your machine: they run inside the containers.

### 1. Get the project

```bash
git clone git@github.com:radouani-md/Transcendence.git
cd Transcendence/ft_transcendence
```

All the next commands are run from the `ft_transcendence` folder.

### 2. Create the `.env` file

Create `ft_transcendence/.env` with the content below and replace every `<...>`. Generate a **different** value for each secret and password with `openssl rand -hex 32`.

```dotenv
# ---------- Shared secrets ----------
JWT_SECRET=<openssl rand -hex 32>
# At least 32 characters, or the auth service refuses to start
INTERNAL_API_KEY=<openssl rand -hex 32>
# Must be exactly 64 hexadecimal characters
TWO_FACTOR_CHALLENGE_SECRET=<openssl rand -hex 32>
# Signs the QR codes of the tickets
QR_SECRET=<openssl rand -hex 32>

# ---------- First admin account ----------
ADMIN_EMAIL=<your email>
ADMIN_USERNAME=<username>
ADMIN_fullName=<full name>
# At least 16 characters, without common words such as "admin" or "password"
ADMIN_PASSWORD=<openssl rand -hex 16>

# ---------- Football API ----------
FOOTBALL_API_URL=https://api.football-data.org/v4
FOOTBALL_API_KEY=<your football-data.org key>

# ---------- Public address of the site ----------
APP_URL=https://localhost:8443

# ---------- Databases: one per service ----------
# In each URL, use the same user, password and name as the three lines above it
AUTH_POSTGRES_HJ_USER=auth
AUTH_POSTGRES_HJ_PASSWORD=<password 1>
AUTH_POSTGRES_HJ_DB=auth
AUTH_DATABASE_HJ_URL=postgresql://auth:<password 1>@auth-hajar-db:5432/auth

PROFILE_POSTGRES_USER=profile
PROFILE_POSTGRES_PASSWORD=<password 2>
PROFILE_POSTGRES_DB=profile
PROFILE_DATABASE_URL=postgresql://profile:<password 2>@profile-db:5432/profile

SOCIAL_POSTGRES_USER=social
SOCIAL_POSTGRES_PASSWORD=<password 3>
SOCIAL_POSTGRES_DB=social
SOCIAL_DATABASE_URL=postgresql://social:<password 3>@social-db:5432/social

MARKETPLACE_POSTGRES_USER=marketplace
MARKETPLACE_POSTGRES_PASSWORD=<password 4>
MARKETPLACE_POSTGRES_DB=marketplace
MARKETPLACE_DATABASE_URL=postgresql://marketplace:<password 4>@marketplace-db:5432/marketplace

CHAT_POSTGRES_USER=chat
CHAT_POSTGRES_PASSWORD=<password 5>
CHAT_POSTGRES_DB=chat
CHAT_DATABASE_URL=postgresql://chat:<password 5>@chat-db:5432/chat

TICKET_POSTGRES_USER=ticket
TICKET_POSTGRES_PASSWORD=<password 6>
TICKET_POSTGRES_DB=ticket
TICKET_DATABASE_URL=postgresql://ticket:<password 6>@ticket-db:5432/ticket

# Old auth database, still required by the Compose file
AUTH_POSTGRES_USER=auth_old
AUTH_POSTGRES_PASSWORD=<password 7>
AUTH_POSTGRES_DB=auth_old
```

### 3. Create the `.env.reset.password` file

This file holds the mail settings used for password reset and 2FA codes. Create `ft_transcendence/.env.reset.password`:

```dotenv
APP_URL=https://localhost:8443
# Same value as in .env
INTERNAL_API_KEY=<same value as in .env>
SMTP_HOST=<smtp server>
SMTP_PORT=587
SMTP_USER=<smtp user>
SMTP_PASSWORD=<smtp password>
MAIL_FROM=<sender address>
```

No mail server? Leave `SMTP_HOST=` empty. In development, the codes and reset links are then written to the logs of the auth service:

```bash
docker logs touchline-auth-hajar
```

### 4. HTTPS certificate

Nothing to do: `make` creates a self-signed certificate in `infrastructure/nginx/ssl/` if there is none. The certificate and its private key are ignored by Git.

To create a new one, delete the two files and run `make certs`, then restart nginx:

```bash
rm infrastructure/nginx/ssl/server.crt infrastructure/nginx/ssl/server.key
make certs
docker restart touchline-nginx
```

### 5. Start the project

```bash
make
```

The first start takes several minutes because the images are built. The tables are created automatically by `prisma db push` when each service starts.

Open **https://localhost:8443**. The certificate is self-signed, so the browser shows a warning:

- **Chrome and Brave:** choose *Advanced*, then *Proceed to localhost*.
- **Firefox:** choose *Advanced*, then *Accept the Risk and Continue*.

### Useful commands

| Command | What it does |
|---|---|
| `make` | Build and start everything |
| `make ps` | Show the state of the containers |
| `make down` | Stop everything (the data is kept) |
| `make clean` | Stop everything and remove the images (the data is kept) |
| `make re` | Remove the images, then build and start again |

## Team information

| Member | 42 login | Role(s) | Responsibilities |
|---|---|---|---|
| Mohammed Radouani | mradouan | Tech Lead, Developer | Social and marketplace services, public API, admin, PWA, nginx and Docker |
| Youssef Lagzouli | ylagzoul | Project Manager, Developer | Profile service, settings, follow system, matches, user search |
| Abdessamad Ouahidi | abdouahi | Product Owner, Developer | Chat service and WebSockets, online status, ticket service |
| Hajar El Houbbadi | hajel-ho | Developer | Authentication, 2FA, password reset, standings, landing and legal pages |

What each role means in our team:

- **Product Owner:** product vision and priorities
- **Project Manager:** planning and follow-up of the work
- **Tech Lead:** architecture, technical choices and code quality
- **Developer:** everyone builds and tests features

## Project management

- **Work organization:** the project was split by service. Each member owned one or more services, from the database to the user interface, and worked on separate Git branches merged into `main` through GitHub pull requests.
- **Meetings:** about 11 team meetings, 10 in person and 1 online.
- **Task management:** we did not use a dedicated tool such as Trello. Tasks were shared out and followed directly in the meetings.
- **Code management:** Git and GitHub, with branches and pull requests.
- **Communication channels:** Discord and WhatsApp.

## Technical stack

### Frontend

| Technology | Use |
|---|---|
| Next.js 16 and React 19 | Pages, routing and user interface |
| TypeScript | Typed code |
| Tailwind CSS 4 | Styling |
| Base UI and shadcn/ui | Accessible base of the reusable components |
| Lucide | Icons |
| next-intl | Translations in English, French and Arabic |
| React Toastify | Messages shown to the user |

### Backend

| Technology | Use |
|---|---|
| NestJS (Node.js, TypeScript) | Seven independent services |
| Prisma ORM | Database schema and queries |
| ws | WebSocket server of the chat |
| JWT and bcrypt | Sessions and password hashing |
| class-validator | Validation of every request on the server |
| Nodemailer | 2FA codes and password reset emails |
| Swagger and NestJS Throttler | Documentation and rate limiting of the public API |

### Database

**PostgreSQL 17**, with one separate database per service. We chose it because our data is relational (users, posts, comments, orders), it guarantees unique values and consistent transactions (for example, a user can like a post only once), and it works very well with Prisma.

### Infrastructure

Docker Compose starts every container, and **nginx** is the single entry point: it handles HTTPS and sends each request to the right service.

### Main technical choices

| Choice | Reason |
|---|---|
| **Microservices** | Each member could build and restart a service without blocking the others |
| **NestJS** | Clear structure (modules, controllers, services, guards) shared by all services |
| **Next.js** | File-based routing and fast development with React |
| **One database per service** | Services stay independent and only talk through their APIs |
| **Session check in nginx** | After a password change or an account deletion, old tokens are refused in one place, before the request reaches the service |
| **`prisma db push`** | `schema.prisma` is the single source for the tables, with no conflicts between migration files |

## Architecture

```mermaid
flowchart TD
    B[Browser] -->|HTTPS / WSS :8443| N[nginx]
    N --> F[Frontend<br/>Next.js]
    N --> A[Auth service]
    N --> P[Profile service]
    N --> S[Social service]
    N --> M[Marketplace service]
    N --> C[Chat service]
    N --> T[Ticket service]
    N --> G[Matches service]
    A --> DA[(auth)]
    P --> DP[(profile)]
    S --> DS[(social)]
    M --> DM[(marketplace)]
    C --> DC[(chat)]
    T --> DT[(ticket)]
    G --> X[football-data.org]
```

| Service | Single responsibility |
|---|---|
| `auth-service-hajar` | Accounts, sessions, 2FA, password reset, admin user management |
| `profile-service` | Bio, avatar, cover, photos, follow system |
| `social-service` | Posts, likes, comments |
| `marketplace-service` | Products, purchases, API keys, public API |
| `chat-service` | Conversations, messages, online status |
| `ticket-service` | Match tickets and orders |
| `matches-service` | Matches and standings from the football API |

The services communicate through REST. For example, auth calls the profile service to create a profile when a user signs up.

## Database schema

Each service owns its database. A user is identified everywhere by the same UUID, `User.id` in the auth database. Because the databases are separate, links between services (dotted lines) are stored as a UUID and are not foreign keys.

```mermaid
erDiagram
    User ||--o{ RefreshToken : has
    User ||--o{ PasswordResetToken : has
    User ||--o{ TwoFactorCode : has
    User ||..|| Profile : "userId"
    Profile ||--o{ ProfilePhoto : has
    Profile ||--o{ Follow : "follower / following"
    User ||..o{ Post : "userId"
    Post ||--o| PostMedia : has
    Post ||--o{ Reaction : has
    Post ||--o{ Comment : has
    User ||..o{ Listing : "sellerId"
    Listing ||--o{ ProductBuyer : has
    User ||..o{ ApiKey : "ownerId"
    User ||..o{ Conversation : "userAId / userBId"
    Conversation ||--o{ Message : has
    User ||..o{ Ticket : "clubId"
    Ticket ||--o{ Order : has

    User {
        uuid id PK
        string username UK
        string email UK
        string password "bcrypt hash"
        enum role "FAN, CLUB, ADMIN"
        boolean twoFactorEnabled
        int sessionVersion
    }
    Profile {
        int id PK
        uuid userId UK
        string bio
        string avatarUrl
        string coverUrl
    }
    Post {
        int id PK
        uuid userId
        string content
        datetime createdAt
    }
    Listing {
        int id PK
        uuid sellerId
        varchar title
        decimal price "10,2"
        string imageUrl
    }
    Conversation {
        uuid id PK
        uuid userAId
        uuid userBId
    }
    Message {
        uuid id PK
        uuid conversationId FK
        uuid senderId
        varchar content "4000"
        datetime readAt
    }
    Ticket {
        uuid id PK
        string clubId
        datetime startsAt
        string section
        int price
        int capacity
        int sold
    }
```

| Database | Table | Key fields | Rule |
|---|---|---|---|
| auth | `User` | `id` UUID, `username`, `email`, `password`, `role` | Unique username and email |
| auth | `RefreshToken` | `tokenHash`, `userId`, `expiresAt` | Only the hash is stored |
| auth | `PasswordResetToken` | `tokenHash`, `userId`, `expiresAt` | Works once, for 30 minutes |
| auth | `TwoFactorCode` | `userId`, `purpose`, `codeHash`, `attempts`, `expiresAt` | One code per user and purpose |
| profile | `Profile` | `userId`, `bio`, `avatarUrl`, `coverUrl` | One profile per user |
| profile | `ProfilePhoto` | `profileId`, `imageUrl` | Deleted with the profile |
| profile | `Follow` | `followerId`, `followingId` | Unique pair |
| social | `Post` | `userId`, `content` | |
| social | `PostMedia` | `postId`, `url`, `type` (`IMAGE`, `VIDEO`) | One file per post |
| social | `Reaction` | `postId`, `userId` | One like per user and post |
| social | `Comment` | `postId`, `userId`, `content` | Deleted with the post |
| marketplace | `Listing` | `sellerId`, `title`, `price`, `imageUrl` | |
| marketplace | `ProductBuyer` | `productId`, `buyerId` | Unique pair |
| marketplace | `ApiKey` | `name`, `keyHash`, `ownerId`, `revokedAt` | Only the hash is stored |
| chat | `Conversation` | `userAId`, `userBId` | One conversation per pair of users |
| chat | `Message` | `conversationId`, `senderId`, `content`, `readAt` | Deleted with the conversation |
| ticket | `Ticket` | `clubId`, `homeTeam`, `awayTeam`, `startsAt`, `section`, `price`, `capacity`, `sold` | |
| ticket | `Order` | `userId`, `ticketId` | |

## Features list

| Feature | Description | Member(s) |
|---|---|---|
| Sign up and log in | Email and password, input validation, sessions with refresh tokens, limit on failed logins | Hajar |
| Two-factor authentication | 6-digit code sent by email, turned on or off in the settings | Hajar |
| Password reset | One-time link sent by email | Hajar |
| Landing, Privacy Policy and Terms pages | Public pages, linked from the footer | Hajar |
| Standings | League tables, also shown on the landing page | Hajar |
| Profile | Bio, avatar with a default image, cover, photos, posts | Youssef |
| Settings | Edit name, username, email, bio, password and images; delete the account | Youssef |
| Follow system | Follow and unfollow, lists of followers and following | Youssef |
| User search | Find users from the header | Youssef |
| Matches | List of matches with filters: live, upcoming, finished | Youssef |
| Chat | Private messages in real time, read receipts, conversation search, message history | Abdessamad |
| Online status | See who is online in the chat | Abdessamad |
| Tickets | Clubs sell tickets by section, fans buy them and get a signed QR code | Abdessamad |
| Feed | Photo and video posts by clubs, likes, comments, infinite scroll | Mohammed |
| Marketplace | Sell, edit, delete and buy items; buyer and seller then talk in the chat | Mohammed |
| Public API | Manage products from another application with an API key | Mohammed |
| Admin page | List, create, edit and delete users | Mohammed |
| Languages and RTL | English, French and Arabic, with a language switcher | Everyone |
| HTTPS entry point and containers | nginx, Docker Compose, session check | Mohammed |

## Modules

### Point calculation

Major = 2 points, Minor = 1 point.

| # | Module | Category | Type | Points | Member(s) |
|---|---|---|---|---|---|
| 1 | Frontend framework (Next.js / React) | Web | Minor | 1 | Everyone |
| 2 | Backend framework (NestJS) | Web | Minor | 1 | Everyone |
| 3 | Real-time features with WebSockets | Web | Major | 2 | Abdessamad |
| 4 | Public API | Web | Major | 2 | Mohammed |
| 5 | Progressive Web App | Web | Minor | 1 | Mohammed |
| 6 | Custom-made design system | Web | Minor | 1 | Everyone |
| 7 | Multiple languages | Accessibility and Internationalization | Minor | 1 | Everyone |
| 8 | Right-to-left support | Accessibility and Internationalization | Minor | 1 | Mohammed, Hajar |
| 9 | Standard user management and authentication | User Management | Major | 2 | Hajar, Youssef |
| 10 | Advanced permissions system | User Management | Major | 2 | Mohammed, Hajar |
| 11 | Two-factor authentication | User Management | Minor | 1 | Hajar |
| 12 | Backend as microservices | DevOps | Major | 2 | Everyone |
| 13 | User interaction (chat, profiles, friends) | Web | Major | 2 | Abdessamad, Youssef |
| 14 | ORM (Prisma) | Web | Minor | 1 | Everyone |
| 15 | Support for additional browsers | Accessibility and Internationalization | Minor | 1 | Everyone |
| 16 | Social feed (custom module) | Modules of choice | Minor | 1 | Mohammed |
| | **Total** | | **6 Major + 10 Minor** | **22** | |

### Justification and implementation

**1. Frontend framework (Minor).**
*Why:* the application has many interactive pages that share the same components.
*How:* Next.js 16 with React 19. The pages are in `frontend/src/app`, the shared components in `frontend/src/components`, and the calls to the backend in `frontend/src/lib/api`.

**2. Backend framework (Minor).**
*Why:* all services needed the same clear structure, so that any member can read any service.
*How:* every service is a NestJS application with modules, controllers, services, guards for authentication and DTOs for validation.

**3. Real-time features with WebSockets (Major).**
*Why:* a chat is only useful if messages arrive at once, without reloading.
*How:* the chat service opens a WebSocket at `/ws/chat` when the user logs in. It sends new messages, read receipts and online or offline changes only to the users concerned. A ping every 30 seconds removes lost connections, and the browser reconnects automatically after 3 seconds.

**4. Public API (Major).**
*Why:* a shop or a club can manage its products from its own application.
*How:* five endpoints under `/api/public/v1/products`. The key is sent in the `x-api-key` header and only its hash is stored. The limit is 60 requests per minute. See [Public API](#public-api).

**5. Progressive Web App (Minor).**
*Why:* fans often use their phone, for example in the stadium with a weak connection.
*How:* a web manifest with icons and screenshots (`frontend/src/app/manifest.ts`), and a service worker (`frontend/public/sw.js`) that shows an offline page. See [Known limitations](#known-limitations).

**6. Custom-made design system (Minor).**
*Why:* four people built the pages, and the site must still look like one product.
*How:* 11 reusable components in `frontend/src/components/ui`: alert dialog, avatar, badge, button, card, dialog, dropdown menu, input, label, tabs and textarea. They are built on Base UI and shadcn/ui and adapted to our design. Main colors: blue `#0055FF`, orange `#FF4D00`, text `#111111` and `#6B7280`, borders `#E5E7EB`. Icons: Lucide.

**7. Multiple languages (Minor).**
*Why:* football is international, and our first users speak Arabic, French or English.
*How:* `next-intl` with more than 530 texts per language in `frontend/src/lib/translations.ts`. The language switcher is in the header and the choice is saved in a cookie.

**8. Right-to-left support (Minor).**
*Why:* Arabic must be comfortable to read, not only translated.
*How:* choosing Arabic sets `dir="rtl"` on the whole page, which mirrors the text, cards, header and forms. Pages such as the chat and the tickets also adapt their icons and spacing. See [Known limitations](#known-limitations).

**9. Standard user management and authentication (Major).**
*Why:* everything in a social platform starts from an account and a profile.
*How:* the auth service manages accounts and sessions. The profile service manages the profile page, avatar (with a default one) and cover. Users add each other with the follow system, and the online status comes from the WebSocket connection.

**10. Advanced permissions system (Major).**
*Why:* fans, clubs and admins do not have the same needs or rights.
*How:* three roles, `FAN`, `CLUB` and `ADMIN`. The admin page allows viewing, creating, editing and deleting users. The rights are checked on the server (for example, only clubs can publish posts or sell tickets), and the menu and pages change with the role.

**11. Two-factor authentication (Minor).**
*Why:* a stolen password must not be enough to enter an account.
*How:* a 6-digit code is sent by email when 2FA is turned on and at each login. A code works once, for 10 minutes and with at most 5 tries. Only its hash is stored.

**12. Backend as microservices (Major).**
*Why:* the parts of the project are independent, and so was the work of each member.
*How:* seven services, each with one responsibility and its own container. Six have their own database; the matches service has none because its data comes from the football API. They communicate through REST. See [Architecture](#architecture).

**13. User interaction (Major).**
*Why:* a community only exists if its members can find each other, talk and stay in contact.
*How:* the three required parts work together:

- **Chat:** users send and receive private messages. The *Message* button on a profile opens the conversation, and buyers and sellers use the same chat.
- **Profiles:** every user has a page with a name, bio, avatar, cover and posts, which other users can open.
- **Friends:** the follow system plays this role. Users follow and unfollow each other and see the lists of followers and following.

**14. ORM (Minor).**
*Why:* typed queries avoid many mistakes and protect against SQL injection, and the tables are described in one readable file.
*How:* the six services that have a database use Prisma. Each one has its own `prisma/schema.prisma`, with its relations, unique rules and indexes.

**15. Support for additional browsers (Minor).**
*Why:* fans do not all use Chrome.
*How:* the site relies on standard web features only. We support **Firefox** and **Brave** in addition to Chrome, with the same design in all three. The tests and the limitations are in [Browser support](#browser-support).

**16. Social feed (Minor, custom module).**

- *Why we chose it:* the feed is the heart of a social network, but no module of the subject covers posts, comments and likes. Profiles, friends and chat are **not** counted here, because they belong to module 13.
- *What it does:* clubs publish photo and video posts. Everyone can like and comment on them, and the feed loads more posts while the user scrolls.
- *Technical challenges:*
  - **Large feed:** posts are loaded 10 at a time with a cursor, so a new post does not create duplicates or gaps while scrolling.
  - **Data in two services:** the names of the authors are in the auth service. The social service asks for all the authors of a page in one request, not one request per post.
  - **Likes:** the database accepts only one like per user and post, even if the user clicks many times.
  - **Safe uploads:** the server reads the real content of the file, not only its name or declared type. It accepts PNG, JPEG, WebP, MP4 and WebM up to 50 MB, and deletes refused files from the disk.
- *Value for the project:* it gives clubs a way to speak to their fans, and gives fans a reason to come back.
- *Why Minor:* it is a complete feature with its own service, database and interface, but it is smaller than a Major module: there is no recommendation algorithm, and new posts are not pushed in real time.

## Individual contributions

### Mohammed Radouani

- **Social service:** posts, likes and comments, with pagination
- **Marketplace service:** products, purchases and image upload
- **Public API:** API keys, rate limiting, Swagger documentation and the developers page
- **Admin page** and its API
- **PWA**, first RTL support, header and sidebar
- **Infrastructure:** nginx, Docker Compose, one database per service
- **Challenge:** learning Tailwind CSS. At first it was not clear how it works or how to use it to design a website, especially a responsive one.
- **Solution:** learning step by step with the help of AI, which explained each utility class and compared it with traditional CSS, until building responsive pages became natural.

### Youssef Lagzouli

- **Profile service:** bio, avatar, cover and photos
- **Follow system**, in the frontend and the backend
- **Settings page**
- **Matches** page and service, and user search
- **Translations** of the profile, matches and settings pages
- **Challenge:** after uploading an image, it did not appear on the page until the page was refreshed.
- **Solution:** managing the images with the `useState` hook. When an upload succeeds, the state is updated, so the component renders again and shows the new image without a refresh.

### Abdessamad Ouahidi

- **Chat service:** conversations, message history and read receipts
- **WebSocket server**, online status and tests of the chat service
- **Chat page**, for desktop and mobile
- **Ticket service** and tickets page
- **Translations** of the chat, tickets and developers pages
- **Challenge:** with WebSocket alone, the chat could stop working if the connection failed.
- **Solution:** adding a REST API as a fallback, so the frontend can still send messages to the backend when the WebSocket is not available.

### Hajar El Houbbadi

- **Auth service:** sign up, log in, log out and refresh tokens
- **Two-factor authentication** and **password reset** by email
- **Login, sign up, Privacy Policy and Terms** pages
- **Standings**, in the backend, on their own page and on the landing page
- **Translations** of the landing and authentication pages
- **Challenge:** authentication, especially the forgotten password and 2FA. It was confusing at first to understand how all the parts work together.
- **Solution:** taking it step by step, testing each feature and fixing the problems until everything worked correctly.

## Public API

The interactive documentation (Swagger) is at `https://localhost:8443/api/public/docs`.

1. Log in, open **Settings → API** and create a key.
2. Send it in the `x-api-key` header.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/public/v1/products` | List the products, 10 per page |
| `GET` | `/api/public/v1/products/{id}` | Get one product |
| `POST` | `/api/public/v1/products` | Create a product with an image |
| `PUT` | `/api/public/v1/products/{id}` | Update your product |
| `DELETE` | `/api/public/v1/products/{id}` | Delete your product |

```bash
curl -k -H "x-api-key: <your key>" https://localhost:8443/api/public/v1/products
```

More than 60 requests in one minute returns `429 Too Many Requests`.

## Browser support

| Browser | Version tested | Engine |
|---|---|---|
| Google Chrome | 158 | Chromium |
| Mozilla Firefox | 162 | Gecko |
| Brave | 158 | Chromium |

The same automated scenario was run in the three browsers on Linux, and every step passed:

- sign up, log in, session kept after a reload, log out
- publish a photo post, like it, comment on it
- follow a user, open the chat from a profile, exchange messages in real time, online status
- sell a product with a photo, sell a ticket with the date and time pickers, buy it and get the QR code
- change the name and avatar, create an API key
- matches and standings pages, French, and Arabic from right to left
- layout on desktop (1440 px) and phone (390 px): the pages have the same size in the three browsers

**Browser-specific limitations**

- **Firefox:** when a page is left or reloaded while the chat is still connecting, Firefox writes a "can't establish a connection" message in its console. The chat then connects normally.
- **Date and time pickers, drop-down arrows:** they are drawn by the browser, so they look slightly different in each one.
- **Safari and Edge:** not tested.

## Known limitations

- **PWA:** the service worker is written but not registered by the application yet, so the offline page is not active.
- **RTL:** on desktop, the side menu stays on the left in Arabic.
- **Online status:** it is shown in the chat only, not on the profile page.
- **Matches:** the free plan of the football API limits the number of calls and the competitions available, so the matches page can be empty on some days.
- **Marketplace:** there is no online payment. The buyer and the seller agree on the quantity and payment in the chat.
- **HTTPS:** the certificate is self-signed, because the project runs locally.

## Resources

### Documentation

- [Next.js](https://nextjs.org/docs) and [React](https://react.dev)
- [NestJS](https://docs.nestjs.com)
- [Prisma](https://www.prisma.io/docs) and [PostgreSQL](https://www.postgresql.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs) and [shadcn/ui](https://ui.shadcn.com)
- [next-intl](https://next-intl.dev)
- [Docker Compose](https://docs.docker.com/compose/) and [nginx](https://nginx.org/en/docs/)
- [football-data.org API](https://www.football-data.org/documentation/quickstart)

### Articles and references

- [MDN: WebSockets API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [MDN: Progressive web apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [OWASP: Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Microservices, by Martin Fowler](https://martinfowler.com/articles/microservices.html)

### How AI was used

| Task | Part of the project |
|---|---|
| Testing the application and listing bugs | All services and the frontend |
| Checking the configuration and explaining it | nginx, Docker Compose, Prisma |
| Replacing Prisma migrations with `prisma db push` | Docker Compose and the services |
| Removing uploaded files that were refused | Social and marketplace services |
| Running the browser compatibility tests | Frontend |
| Writing this README, from the code and the answers of the team | Documentation |

How each member used it:

| Member | Use of AI |
|---|---|
| Mohammed | Understanding new concepts, how each framework works and how the services communicate; fixing problems and following best practices; help with the design of the website and the infrastructure |
| Youssef | Learning assistant: React Hooks, Next.js, Tailwind CSS, Prisma and database operations |
| Abdessamad | Learning tool to understand concepts during the project |
| Hajar | Understanding concepts and improving the code of login, registration, 2FA, forgotten password, landing page and standings; testing cases that are hard to test by hand, such as many users logging in at the same time |
