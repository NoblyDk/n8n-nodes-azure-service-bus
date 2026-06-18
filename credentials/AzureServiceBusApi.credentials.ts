import type {
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AzureServiceBusApi implements ICredentialType {
	name = 'azureServiceBusApi';

	displayName = 'Azure Service Bus API';

	documentationUrl = 'https://github.com/NoblyDk/n8n-nodes-azure-service-bus#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'options',
			options: [
				{
					name: 'Connection String (SAS)',
					value: 'connectionString',
				},
				{
					name: 'Managed Identity / Entra ID',
					value: 'managedIdentity',
				},
			],
			default: 'connectionString',
			description:
				'How to authenticate to the namespace. Use Managed Identity / Entra ID when the namespace has local (SAS) authentication disabled.',
		},
		{
			displayName: 'Connection String',
			name: 'connectionString',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			placeholder:
				'Endpoint=sb://<namespace>.servicebus.windows.net/;SharedAccessKeyName=<policy>;SharedAccessKey=<key>',
			required: true,
			displayOptions: {
				show: {
					authentication: ['connectionString'],
				},
			},
			description:
				'The connection string for your Azure Service Bus namespace. Find it in Azure Portal under Shared Access Policies.',
		},
		{
			displayName: 'Fully Qualified Namespace',
			name: 'fullyQualifiedNamespace',
			type: 'string',
			default: '',
			placeholder: '<namespace>.servicebus.windows.net',
			required: true,
			displayOptions: {
				show: {
					authentication: ['managedIdentity'],
				},
			},
			description:
				'The <namespace>.servicebus.windows.net host. The identity must hold an Azure Service Bus Data role (Receiver/Sender/Owner) on the namespace or entity.',
		},
		{
			displayName: 'Managed Identity Client ID',
			name: 'managedIdentityClientId',
			type: 'string',
			default: '',
			placeholder: 'leave empty for system-assigned / AZURE_CLIENT_ID',
			displayOptions: {
				show: {
					authentication: ['managedIdentity'],
				},
			},
			description:
				'Client ID of the user-assigned managed identity to use. Leave empty to use the system-assigned identity or DefaultAzureCredential resolution (e.g. the AZURE_CLIENT_ID environment variable).',
		},
	];
}
