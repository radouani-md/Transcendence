COMPOSE = docker compose -f compose.dev.yaml

SSL_DIR = infrastructure/nginx/ssl
CERT = $(SSL_DIR)/server.crt
KEY = $(SSL_DIR)/server.key

all : certs
	$(COMPOSE) up --build -d


up : certs
	$(COMPOSE) up --build -d

# Creates a self-signed certificate for nginx, only if it is missing.
certs :
	@if [ ! -f $(CERT) ] || [ ! -f $(KEY) ]; then \
		mkdir -p $(SSL_DIR) && \
		openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
			-addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
			-keyout $(KEY) -out $(CERT); \
	fi

build :
	$(COMPOSE) build

down :
	$(COMPOSE) down
ps :
	$(COMPOSE) ps

clean :
	$(COMPOSE) down --rmi all

fclean: clean
	$(COMPOSE) down 

re : fclean all