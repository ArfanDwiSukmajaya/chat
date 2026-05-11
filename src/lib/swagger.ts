import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Chat API',
      version: '2.0.0',
      description: 'API untuk sistem chat real-time antar 2 user (room-based)',
    },
    servers: [{ url: 'http://localhost:3000' }],
    tags: [
      { name: 'Users', description: 'User discovery — cari user untuk diajak chat' },
      { name: 'Chat', description: 'Room & pesan — buka room lalu kirim pesan' },
    ],

    components: {
      schemas: {
        // ── Request Bodies ──────────────────────────────────────────────
        OpenConversationBody: {
          type: 'object',
          required: ['userId1', 'userId2'],
          properties: {
            userId1: { type: 'string', example: '014a9cd5-d191-4a42-a332-9f0087608f5d', description: 'ID user yang membuka chat (biasanya diri sendiri)' },
            userId2: { type: 'string', example: '741f0e26-d58f-4c89-88ee-9abda50303d2', description: 'ID user yang ingin diajak chat (dari daftar user)' },
          },
        },
        SendMessageBody: {
          type: 'object',
          required: ['senderId', 'conversationId', 'content'],
          properties: {
            senderId:       { type: 'string', example: '014a9cd5-d191-4a42-a332-9f0087608f5d', description: 'ID user pengirim' },
            conversationId: { type: 'string', example: 'uuid-conversation', description: 'ID room — didapat dari POST /api/chat/conversation' },
            content:        { type: 'string', example: 'Halo bro, gimana?' },
          },
        },

        // ── Response Objects ────────────────────────────────────────────
        UserSummary: {
          type: 'object',
          properties: {
            id:       { type: 'string' },
            username: { type: 'string' },
            fullName: { type: 'string' },
            role:     { type: 'string', example: 'RO / MT / Regional' },
          },
        },
        Conversation: {
          type: 'object',
          properties: {
            id:           { type: 'string' },
            createdAt:    { type: 'string', format: 'date-time' },
            startedBy:    { $ref: '#/components/schemas/UserSummary' },
            participant:  { $ref: '#/components/schemas/UserSummary' },
          },
        },
        Message: {
          type: 'object',
          properties: {
            id:             { type: 'string' },
            content:        { type: 'string' },
            isRead:         { type: 'boolean' },
            createdAt:      { type: 'string', format: 'date-time' },
            senderId:       { type: 'string' },
            conversationId: { type: 'string' },
            sender:         { $ref: '#/components/schemas/UserSummary' },
          },
        },

        // ── Generic Wrappers ────────────────────────────────────────────
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
    },

    paths: {
      // ── Users ──────────────────────────────────────────────────────────
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'Ambil daftar semua user',
          description: 'Gunakan `excludeId` untuk menyembunyikan diri sendiri dari daftar.',
          parameters: [
            {
              name: 'excludeId',
              in: 'query',
              required: false,
              description: 'ID user yang dikecualikan (biasanya ID diri sendiri)',
              schema: { type: 'string' },
              example: '014a9cd5-d191-4a42-a332-9f0087608f5d',
            },
          ],
          responses: {
            '200': {
              description: 'Daftar user berhasil diambil',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: { type: 'array', items: { $ref: '#/components/schemas/UserSummary' } },
                    },
                  },
                },
              },
            },
            '500': { description: 'Server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          },
        },
      },

      // ── Step 1: Buka / buat room ────────────────────────────────────────
      '/api/chat/conversation': {
        post: {
          tags: ['Chat'],
          summary: '① Buka room chat antara 2 user',
          description:
            'Panggil ini saat user **klik nama orang** di daftar. ' +
            'Kalau room sudah ada, langsung return room yang lama. ' +
            '**Simpan `conversationId` dari response ini** — dipakai untuk kirim pesan.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/OpenConversationBody' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Room berhasil dibuka (baru atau lama)',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data:    { $ref: '#/components/schemas/Conversation' },
                    },
                  },
                },
              },
            },
            '400': { description: 'Input tidak valid', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            '500': { description: 'Server error',    content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          },
        },
      },

      // ── Step 2: Kirim pesan ─────────────────────────────────────────────
      '/api/chat/send': {
        post: {
          tags: ['Chat'],
          summary: '② Kirim pesan ke dalam room',
          description:
            'Gunakan `conversationId` dari response **① Buka room**. ' +
            'Tidak perlu kirim `recipientId` lagi.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SendMessageBody' },
              },
            },
          },
          responses: {
            '201': {
              description: 'Pesan berhasil dikirim',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Pesan berhasil dikirim.' },
                      data:    { $ref: '#/components/schemas/Message' },
                    },
                  },
                },
              },
            },
            '400': { description: 'Input tidak lengkap',       content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            '404': { description: 'Conversation tidak ditemukan', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            '500': { description: 'Server error',               content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          },
        },
      },

      // ── Step 3: Lihat riwayat ───────────────────────────────────────────
      '/api/chat/messages/{conversationId}': {
        get: {
          tags: ['Chat'],
          summary: '③ Ambil semua pesan dalam room',
          parameters: [
            {
              name: 'conversationId',
              in: 'path',
              required: true,
              description: 'ID room — dari response ① Buka room',
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': {
              description: 'Riwayat pesan berhasil diambil',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data:    { type: 'array', items: { $ref: '#/components/schemas/Message' } },
                    },
                  },
                },
              },
            },
            '400': { description: 'conversationId tidak diberikan', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            '500': { description: 'Server error',                   content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
