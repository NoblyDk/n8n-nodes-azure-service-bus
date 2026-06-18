const mockServiceBusClient = jest.fn();
const mockAdminClient = jest.fn();
const mockDefaultAzureCredential = jest.fn();
const mockManagedIdentityCredential = jest.fn();

jest.mock('@azure/service-bus', () => ({
	ServiceBusClient: jest.fn().mockImplementation((...args: unknown[]) => mockServiceBusClient(...args)),
	ServiceBusAdministrationClient: jest
		.fn()
		.mockImplementation((...args: unknown[]) => mockAdminClient(...args)),
}));

jest.mock('@azure/identity', () => ({
	DefaultAzureCredential: jest.fn().mockImplementation(() => mockDefaultAzureCredential()),
	ManagedIdentityCredential: jest
		.fn()
		.mockImplementation((clientId?: string) => mockManagedIdentityCredential(clientId)),
}));

import { ServiceBusClient, ServiceBusAdministrationClient } from '@azure/service-bus';
import { DefaultAzureCredential, ManagedIdentityCredential } from '@azure/identity';

import { createServiceBusClient, createAdministrationClient } from '../GenericFunctions';

describe('Azure Service Bus authentication', () => {
	beforeEach(() => jest.clearAllMocks());

	describe('connection string (SAS)', () => {
		const credentials = {
			authentication: 'connectionString' as const,
			connectionString: 'Endpoint=sb://test.servicebus.windows.net/;SharedAccessKeyName=k;SharedAccessKey=s',
		};

		it('builds ServiceBusClient from the connection string only', () => {
			createServiceBusClient(credentials);
			expect(ServiceBusClient).toHaveBeenCalledWith(credentials.connectionString);
			expect(DefaultAzureCredential).not.toHaveBeenCalled();
			expect(ManagedIdentityCredential).not.toHaveBeenCalled();
		});

		it('builds the administration client from the connection string only', () => {
			createAdministrationClient(credentials);
			expect(ServiceBusAdministrationClient).toHaveBeenCalledWith(credentials.connectionString);
		});
	});

	describe('managed identity / Entra ID', () => {
		it('uses a user-assigned identity when a client ID is given', () => {
			createServiceBusClient({
				authentication: 'managedIdentity',
				fullyQualifiedNamespace: 'ns.servicebus.windows.net',
				managedIdentityClientId: 'client-123',
			});

			expect(ManagedIdentityCredential).toHaveBeenCalledWith('client-123');
			expect(DefaultAzureCredential).not.toHaveBeenCalled();
			expect(ServiceBusClient).toHaveBeenCalledWith(
				'ns.servicebus.windows.net',
				expect.anything(),
			);
		});

		it('falls back to DefaultAzureCredential when no client ID is given', () => {
			createServiceBusClient({
				authentication: 'managedIdentity',
				fullyQualifiedNamespace: 'ns.servicebus.windows.net',
			});

			expect(DefaultAzureCredential).toHaveBeenCalled();
			expect(ManagedIdentityCredential).not.toHaveBeenCalled();
			expect(ServiceBusClient).toHaveBeenCalledWith(
				'ns.servicebus.windows.net',
				expect.anything(),
			);
		});

		it('builds the administration client with the namespace + a token credential', () => {
			createAdministrationClient({
				authentication: 'managedIdentity',
				fullyQualifiedNamespace: 'ns.servicebus.windows.net',
				managedIdentityClientId: 'client-123',
			});

			expect(ManagedIdentityCredential).toHaveBeenCalledWith('client-123');
			expect(ServiceBusAdministrationClient).toHaveBeenCalledWith(
				'ns.servicebus.windows.net',
				expect.anything(),
			);
		});
	});
});
