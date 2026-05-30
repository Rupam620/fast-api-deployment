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
