# Altairis Travel — Backoffice Hub

Backoffice operativo central para **Viajes Altairis**, grupo internacional de distribución hotelera y servicios turísticos B2B.

MVP fullstack que permite administrar hoteles, tipos de habitación, disponibilidad/inventario y reservas desde una interfaz unificada.

---

## Quick Start

```bash
git clone <repo-url>
cd hotel
docker-compose up --build
```

Aguardar ~2 minutos na primeira vez (download de imagens + build). Quando aparecer `Started BackofficeApplication`, acessar:

| Serviço | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **API REST** | http://localhost:8080/api |
| **Swagger UI** | http://localhost:8080/swagger-ui.html |

> O banco PostgreSQL já vem populado com **15 hotéis**, **46 tipos de habitação**, **disponibilidade de 30 dias** e **20 reservas** de exemplo.

Para parar:

```bash
docker-compose down
```

Para limpar dados e recomeçar do zero:

```bash
docker-compose down -v
docker-compose up --build
```

---

## Stack Técnica

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Spring Boot 3.2.5, Java 17, Spring Data JPA |
| Banco de Dados | PostgreSQL 16 |
| Migrations | Flyway (schema + seed data automáticos) |
| Containerização | Docker, Docker Compose |
| Testes Frontend | Jest 30, React Testing Library |
| Testes Backend | JUnit 5, Mockito, Spring Boot Test |
| Documentação API | SpringDoc OpenAPI (Swagger UI) |

---

## Estrutura do Repositório

```
hotel/
├── backend/                  # Spring Boot API (Java 17)
│   ├── src/main/java/        # Controllers, Services, Entities, DTOs, Repositories
│   ├── src/main/resources/   # application.yml + Flyway migrations (schema + seed)
│   ├── src/test/java/        # 27 testes unitários e de integração
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                 # Next.js 16 (React 19 + TypeScript)
│   ├── src/app/              # Páginas (dashboard, hotels, inventory, reservations)
│   ├── src/components/       # Componentes reutilizáveis (Sidebar, KpiCard, StatusBadge, etc.)
│   ├── src/lib/              # API client + mock data
│   ├── src/types/            # TypeScript interfaces
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml        # Levanta tudo com um comando
└── README.md
```

---

## Fluxo da Aplicação — O que testar

### 1. Dashboard Operativo (`/dashboard`)

**O que é:** Painel executivo com visão geral da operação do dia.

**O que testar:**
- Ao abrir http://localhost:3000, redireciona automaticamente para o dashboard
- Visualizar os **4 KPIs** no topo: Ocupação Total, Reservas do Dia, Cancelamentos, Alertas Operativas
- Ver o gráfico de **Rendimiento Mensual** (barras de ocupação por mês)
- Ver a lista **Llegadas de Hoy** com as próximas chegadas, nome do hóspede, horário e status
- Clicar em **"View All Arrivals"** para ir à página de reservas

---

### 2. Gestión de Hoteles (`/hotels`)

**O que é:** Listagem e administração do catálogo de hotéis.

**O que testar:**

**Visualizar e buscar:**
- Ver tabela com **15 hotéis** populados (nome, categoria/estrelas, ubicação, habitaciones, estado do contrato)
- Usar o campo de busca "Buscar por nombre de hotel o ID..."
- Filtrar por **Ciudad/Destino**, **Cadena Hotelera** ou **Estado Contrato**
- Verificar paginação (os registros estão paginados)

**Criar hotel:**
- Clicar **"Añadir Nuevo Hotel"**
- Preencher: Nome (obrigatório), Ciudad (obrigatório), País (obrigatório), Estrellas (1-5)
- Campos opcionais: Dirección, Teléfono, Email
- Clicar **"Guardar Hotel"** — hotel aparece na tabela

**Navegar para detalhes:**
- Clicar no chevron `>` de qualquer hotel para ver a ficha detalhada

---

### 3. Ficha de Hotel y Habitaciones (`/hotels/{id}`)

**O que é:** Página de detalhes de um hotel específico com seus tipos de habitação.

**O que testar:**

**Informação do hotel:**
- Ver breadcrumb: Hotels > Nome do Hotel
- Ver badge "Active" ao lado do nome
- Ver seção **Property Information**: Location, Contact, Property Type, Total Capacity, Description
- Ver imagem do hotel na coluna direita

**Tipos de habitação:**
- Ver cards dos **Tipos de Habitación** (ex: "Standard Single", "Deluxe Double", "Executive Suite")
- Cada card mostra: Max Capacity, Base Size, Amenities (chips)
- Cards Premium têm badge verde "Premium" e accent bar tertiary

**Criar tipo de habitação:**
- Clicar **"Add Room Type"**
- Preencher: Name (obrigatório), Description, Max Occupancy, Base Price/Night
- Clicar **"Save Room Type"** — card aparece na lista

**Deletar tipo de habitação:**
- Clicar no ícone de lixeira de qualquer room card
- Confirmar a exclusão no diálogo

---

### 4. Inventario y Disponibilidad (`/inventory`)

**O que é:** Calendário visual para gerir disponibilidade de quartos por data.

**O que testar:**

**Visualização do calendário:**
- Ver grid de disponibilidade: linhas = tipos de quarto, colunas = dias do mês
- Hotéis agrupados com header (ex: "Grand Plaza Hotel")
- Células verdes = quartos disponíveis (número visível)
- Células vermelhas = sold out (0)
- Células cinzas = fechado (--)
- Legenda no topo: Available / Sold Out / Closed

**Filtros:**
- Alterar propriedade com dropdown "All Properties"
- Alterar mês com o seletor de mês
- Alternar entre **Availability** e **Pricing** (toggle no topo direito)

**Seleção de datas:**
- Clicar em células do calendário para selecionar um range de datas
- Ao selecionar, aparece o **painel flutuante** no canto inferior direito com:
  - Range selecionado (ex: "Selected: Apr 20 - Apr 22")
  - Nome do room type e hotel
  - Campo **"Set Allotment"** (ajustar número de quartos)
  - Toggle **"Stop Sales"**
  - Botão **"Apply Changes"**

---

### 5. Listado de Reservas (`/reservations`)

**O que é:** Gestão completa de reservas com filtros avançados.

**O que testar:**

**Visualizar reservas:**
- Ver tabela com **20 reservas** (ID, Cliente com avatar, Hotel & Room, Fechas, Estado, Importe)
- IDs no formato `#RES-XXXX` com fonte do booking (Direct Booking, Booking.com, Expedia)
- Coluna **Estado** com badges coloridos: Confirmada (verde), Pendiente (azul), Cancelada (vermelho)
- Coluna **Importe** com valor em € e status do pagamento (Paid/Awaiting Dep./Refunded)
- Preço riscado quando reserva está cancelada

**Filtros:**
- Ver **Check-in Date Range** (pill azul com range de datas)
- Filtrar por **Payment Status** (All/Paid/Pending/Refunded)
- Filtrar por **Booking Status** (All/Confirmada/Pendiente/Cancelada)
- Botão **"More Filters"** para filtros adicionais

**Buscar:**
- Usar campo "Search booking ID..." no topo

**Paginação:**
- Navegar entre páginas com os controles no rodapé da tabela

---

### 6. Sidebar (navegação global)

**O que testar:**
- Sidebar fixa à esquerda com logo "Global Travel Ops / Admin Portal"
- Botão **"New Booking"** no topo
- Menu: Overview, Hotels, Rooms, Availability, Reservations, Analytics
- Item ativo destacado com fundo branco + accent bar azul na esquerda
- Links Support e Sign Out no rodapé

---

## API REST — Endpoints Disponíveis

Todos os endpoints estão documentados no **Swagger UI**: http://localhost:8080/swagger-ui.html

### Dashboard
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/dashboard` | KPIs, reservas recentes, taxa de ocupação |

### Hotéis
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/hotels` | Listar hotéis (paginado, filtrável por name/city/country/stars) |
| GET | `/api/hotels/{id}` | Detalhes de um hotel |
| POST | `/api/hotels` | Criar hotel |
| PUT | `/api/hotels/{id}` | Atualizar hotel |
| DELETE | `/api/hotels/{id}` | Excluir hotel |

### Tipos de Habitação
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/room-types` | Listar tipos (filtrável por hotelId/name) |
| GET | `/api/room-types/{id}` | Detalhes de um tipo |
| POST | `/api/room-types` | Criar tipo de habitação |
| PUT | `/api/room-types/{id}` | Atualizar tipo |
| DELETE | `/api/room-types/{id}` | Excluir tipo |

### Disponibilidad
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/availability` | Listar disponibilidade (filtrável por hotelId/roomTypeId/dateFrom/dateTo) |
| POST | `/api/availability` | Criar registro de disponibilidade |
| POST | `/api/availability/bulk` | Criar disponibilidade em massa (range de datas) |
| PUT | `/api/availability/{id}` | Atualizar disponibilidade |
| DELETE | `/api/availability/{id}` | Excluir registro |

### Reservas
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/reservations` | Listar reservas (filtrável por status/hotelId/dateFrom/dateTo) |
| GET | `/api/reservations/{id}` | Detalhes de uma reserva |
| POST | `/api/reservations` | Criar reserva |
| PUT | `/api/reservations/{id}` | Atualizar reserva |
| DELETE | `/api/reservations/{id}` | Excluir reserva |

---

## Testes

### Frontend (23 testes)

```bash
cd frontend
npm test
```

Testa: Icon, StatusBadge, KpiCard, RoomCard, Pagination.

### Backend (27 testes)

```bash
cd backend
mvn test
```

Testa: HotelService, ReservationService, DashboardService, HotelController, ReservationController.

---

## Design System

A interface segue o design system **"Architectural Concierge"** com:

- **Regra "no-line"**: sem bordas — separação por tonal shifts entre superfícies
- **Paleta cromática**: teals profundos (#004354) para autoridade, grays sofisticados para dados
- **Tipografia**: Inter em todas as variantes (Display, Headline, Body, Label)
- **Accent bar de 2px**: barra vertical primary em cada widget/card como âncora visual
- **Status badges**: cores semânticas (verde=sucesso, vermelho=erro, azul=pendente)
- **Glassmorphism**: painéis flutuantes com backdrop blur e 80% opacity
- **Shadows tonais**: `rgba(25,28,30,0.06)` em vez de cinza escuro
