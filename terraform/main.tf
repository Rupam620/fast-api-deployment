# ১. Provider Configuration
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# ২. Resource Group Creation
resource "azurerm_resource_group" "my_first_rg" {
  name     = "terraform-practice-rg"
  location = "East US"
}

# ৩. Azure Container Registry (ACR)
resource "azurerm_container_registry" "my_acr" {
  name                = "rupamfastapiacr2026" # (নামটি ইউনিক হতে হবে)
  resource_group_name = azurerm_resource_group.my_first_rg.name
  location            = azurerm_resource_group.my_first_rg.location
  sku                 = "Basic"
  admin_enabled       = true
}

# ৪. Azure Storage Account
resource "azurerm_storage_account" "my_storage" {
  name                     = "rupamfastapistorage2026" # (ইউনিক নাম, ছোট হাতের অক্ষর ও সংখ্যা)
  resource_group_name      = azurerm_resource_group.my_first_rg.name
  location                 = azurerm_resource_group.my_first_rg.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
}

# ৫. Log Analytics Workspace (App Insights এর ডেটা সেভ করার জন্য লাগে)
resource "azurerm_log_analytics_workspace" "my_workspace" {
  name                = "fastapi-logs-workspace"
  location            = azurerm_resource_group.my_first_rg.location
  resource_group_name = azurerm_resource_group.my_first_rg.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
}

# ৬. Application Insights (APM Monitoring)
resource "azurerm_application_insights" "my_app_insights" {
  name                = "fastapi-app-insights-tf"
  location            = azurerm_resource_group.my_first_rg.location
  resource_group_name = azurerm_resource_group.my_first_rg.name
  workspace_id        = azurerm_log_analytics_workspace.my_workspace.id
  application_type    = "web"
}

# ৭. Output Connection String (তৈরি হওয়ার পর টার্মিনালে কানেকশন স্ট্রিংটি প্রিন্ট করবে)
output "instrumentation_key" {
  value     = azurerm_application_insights.my_app_insights.instrumentation_key
  sensitive = true
}

output "app_insights_connection_string" {
  value     = azurerm_application_insights.my_app_insights.connection_string
  sensitive = true
}
