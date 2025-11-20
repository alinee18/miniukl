"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    schema: './prisma/schema.prisma',
    datasource: {
        provider: 'mysql',
        url: process.env.DATABASE_URL,
    },
};
//# sourceMappingURL=prisma.config.js.map