import request from 'supertest';
import app from '../../src/app';
import swaggerSpecs from '../../src/config/swagger.config';

describe('Swagger Documentation', () => {
  describe('Swagger UI Endpoints', () => {
    it('should serve Swagger UI at /api-docs/', async () => {
      const response = await request(app)
        .get('/api-docs/');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('text/html');
      expect(response.text).toContain('Hotel PMS API Documentation');
      expect(response.text).toContain('swagger-ui');
    });

    it('should redirect /api-docs to /api-docs/', async () => {
      const response = await request(app)
        .get('/api-docs');

      expect(response.status).toBe(301);
      expect(response.headers.location).toBe('/api-docs/');
    });

    it('should serve Swagger JSON spec', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('application/json');
      
      const spec = response.body;
      expect(spec).toHaveProperty('openapi', '3.0.0');
      expect(spec).toHaveProperty('info');
      expect(spec.info).toHaveProperty('title', 'Hotel Property Management System API');
      expect(spec.info).toHaveProperty('version', '1.0.0');
    });
  });

  describe('OpenAPI Specification', () => {
    it('should have valid OpenAPI structure', () => {
      expect(swaggerSpecs).toHaveProperty('openapi', '3.0.0');
      expect(swaggerSpecs).toHaveProperty('info');
      expect(swaggerSpecs).toHaveProperty('servers');
      expect(swaggerSpecs).toHaveProperty('components');
      expect(swaggerSpecs).toHaveProperty('paths');
    });

    it('should define security schemes', () => {
      expect(swaggerSpecs.components).toHaveProperty('securitySchemes');
      expect(swaggerSpecs.components.securitySchemes).toHaveProperty('bearerAuth');
      expect(swaggerSpecs.components.securitySchemes.bearerAuth).toHaveProperty('type', 'http');
      expect(swaggerSpecs.components.securitySchemes.bearerAuth).toHaveProperty('scheme', 'bearer');
    });

    it('should define common schemas', () => {
      expect(swaggerSpecs.components).toHaveProperty('schemas');
      
      const schemas = swaggerSpecs.components.schemas;
      expect(schemas).toHaveProperty('ApiResponse');
      expect(schemas).toHaveProperty('ValidationError');
      expect(schemas).toHaveProperty('UnauthorizedError');
      expect(schemas).toHaveProperty('NotFoundError');
      expect(schemas).toHaveProperty('User');
      expect(schemas).toHaveProperty('Room');
      expect(schemas).toHaveProperty('Guest');
    });

    it('should have proper server configuration', () => {
      expect(Array.isArray(swaggerSpecs.servers)).toBe(true);
      expect(swaggerSpecs.servers.length).toBeGreaterThan(0);
      
      const devServer = swaggerSpecs.servers.find(s => s.url === 'http://localhost:3002');
      expect(devServer).toBeDefined();
      expect(devServer.description).toBe('Development server');
    });
  });

  describe('API Documentation Coverage', () => {
    const requiredTags = [
      'Authentication',
      'Rooms',
      'Guests', 
      'Reservations',
      'Folio Management',
      'Cash Sessions',
      'Dashboard'
    ];

    it('should document all required API sections', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      const paths = spec.paths;
      
      // Check that we have documented paths for each major section
      expect(paths).toHaveProperty('/api/auth/login');
      expect(paths).toHaveProperty('/api/rooms');
      expect(paths).toHaveProperty('/api/guests');
      expect(paths).toHaveProperty('/api/reservations');
      expect(paths).toHaveProperty('/api/folios/reservation/{reservationId}');
      expect(paths).toHaveProperty('/api/cash-sessions/current');
      expect(paths).toHaveProperty('/api/dashboard/overview');
    });

    it('should have comprehensive authentication documentation', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      const authPaths = {
        '/api/auth/login': 'post',
        '/api/auth/refresh': 'post',
        '/api/auth/logout': 'post',
        '/api/auth/me': 'get'
      };

      for (const [path, method] of Object.entries(authPaths)) {
        expect(spec.paths).toHaveProperty(path);
        expect(spec.paths[path]).toHaveProperty(method);
        expect(spec.paths[path][method]).toHaveProperty('tags');
        expect(spec.paths[path][method].tags).toContain('Authentication');
      }
    });

    it('should document request/response schemas', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      const loginEndpoint = spec.paths['/api/auth/login'].post;
      
      // Check request body documentation
      expect(loginEndpoint).toHaveProperty('requestBody');
      expect(loginEndpoint.requestBody).toHaveProperty('required', true);
      expect(loginEndpoint.requestBody).toHaveProperty('content');
      
      // Check response documentation
      expect(loginEndpoint).toHaveProperty('responses');
      expect(loginEndpoint.responses).toHaveProperty('200');
      expect(loginEndpoint.responses).toHaveProperty('400');
      expect(loginEndpoint.responses).toHaveProperty('401');
    });

    it('should document security requirements', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      
      // Check that protected endpoints have security requirements
      const roomsEndpoint = spec.paths['/api/rooms'].get;
      expect(roomsEndpoint).toHaveProperty('security');
      expect(roomsEndpoint.security).toContainEqual({ bearerAuth: [] });
      
      // Check that public endpoints don't require authentication
      const loginEndpoint = spec.paths['/api/auth/login'].post;
      expect(loginEndpoint.security).toEqual([]);
    });
  });

  describe('Interactive Documentation Features', () => {
    it('should include examples in documentation', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      const loginEndpoint = spec.paths['/api/auth/login'].post;
      
      // Check for request examples
      const requestContent = loginEndpoint.requestBody.content['application/json'];
      expect(requestContent).toHaveProperty('example');
      expect(requestContent.example).toHaveProperty('email');
      expect(requestContent.example).toHaveProperty('password');
      
      // Check for response examples
      const successResponse = loginEndpoint.responses['200'];
      expect(successResponse.content['application/json']).toHaveProperty('example');
    });

    it('should provide parameter documentation', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      const availabilityEndpoint = spec.paths['/api/rooms/availability'].get;
      
      expect(availabilityEndpoint).toHaveProperty('parameters');
      expect(Array.isArray(availabilityEndpoint.parameters)).toBe(true);
      
      const startDateParam = availabilityEndpoint.parameters.find(p => p.name === 'startDate');
      expect(startDateParam).toBeDefined();
      expect(startDateParam).toHaveProperty('required', true);
      expect(startDateParam).toHaveProperty('schema');
      expect(startDateParam.schema).toHaveProperty('type', 'string');
      expect(startDateParam.schema).toHaveProperty('format', 'date');
    });
  });

  describe('Documentation Quality', () => {
    it('should have meaningful descriptions', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      
      // Check API info
      expect(spec.info.description).toBeDefined();
      expect(spec.info.description.length).toBeGreaterThan(10);
      
      // Check endpoint descriptions
      const loginEndpoint = spec.paths['/api/auth/login'].post;
      expect(loginEndpoint).toHaveProperty('summary');
      expect(loginEndpoint).toHaveProperty('description');
      expect(loginEndpoint.summary.length).toBeGreaterThan(5);
    });

    it('should use proper HTTP status codes', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      const createRoomEndpoint = spec.paths['/api/rooms'].post;
      
      expect(createRoomEndpoint.responses).toHaveProperty('201'); // Created
      expect(createRoomEndpoint.responses).toHaveProperty('400'); // Bad Request
      expect(createRoomEndpoint.responses).toHaveProperty('401'); // Unauthorized
      expect(createRoomEndpoint.responses).toHaveProperty('403'); // Forbidden
    });

    it('should document error responses consistently', async () => {
      const response = await request(app)
        .get('/api-docs/swagger.json');

      const spec = response.body;
      
      // Check multiple endpoints for consistent error documentation
      const endpoints = [
        spec.paths['/api/auth/login'].post,
        spec.paths['/api/rooms'].get,
        spec.paths['/api/guests'].get
      ];

      for (const endpoint of endpoints) {
        if (endpoint.responses['401']) {
          expect(endpoint.responses['401']).toHaveProperty('description');
          expect(endpoint.responses['401']).toHaveProperty('content');
          expect(endpoint.responses['401'].content).toHaveProperty('application/json');
        }
      }
    });
  });

  describe('Performance and Accessibility', () => {
    it('should serve documentation quickly', async () => {
      const startTime = Date.now();
      
      const response = await request(app)
        .get('/api-docs/');
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(responseTime).toBeLessThan(2000); // Should load within 2 seconds
    });

    it('should have proper content types', async () => {
      const htmlResponse = await request(app)
        .get('/api-docs/');
      
      expect(htmlResponse.headers['content-type']).toContain('text/html');
      
      const jsonResponse = await request(app)
        .get('/api-docs/swagger.json');
      
      expect(jsonResponse.headers['content-type']).toContain('application/json');
    });

    it('should include proper meta tags for documentation', async () => {
      const response = await request(app)
        .get('/api-docs/');

      expect(response.text).toContain('<title>Hotel PMS API Documentation</title>');
      expect(response.text).toContain('swagger-ui');
    });
  });

  describe('Integration with Application', () => {
    it('should not interfere with API endpoints', async () => {
      // Test that regular API endpoints still work
      const healthResponse = await request(app)
        .get('/health');
      
      expect(healthResponse.status).toBe(200);
      expect(healthResponse.body).toHaveProperty('status', 'OK');
    });

    it('should handle 404s properly for non-existent docs', async () => {
      const response = await request(app)
        .get('/api-docs/non-existent-file');
      
      expect(response.status).toBe(404);
    });

    it('should serve static Swagger UI assets', async () => {
      const response = await request(app)
        .get('/api-docs/swagger-ui-bundle.js');
      
      // Should either serve the file (200) or redirect (3xx)
      expect([200, 301, 302, 304].includes(response.status)).toBe(true);
    });
  });
});", "original_text": "", "replace_all": false}]