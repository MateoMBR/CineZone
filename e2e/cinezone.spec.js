const { test, expect } = require('@playwright/test')

test('page accueil se charge correctement', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/CinéZone/)
  await expect(page.locator('.hero')).toBeVisible()
})

test('navigation vers le catalogue fonctionne', async ({ page }) => {
  await page.goto('/')
  await page.click('a[href="/films"]')
  await expect(page).toHaveURL(/\/films/)
  await expect(page.locator('.films-page')).toBeVisible()
})

test('recherche de film dans le catalogue', async ({ page }) => {
  await page.goto('/films')
  const searchInput = page.locator('#search-film')
  await searchInput.fill('action')
  await expect(searchInput).toHaveValue('action')
})

test('page login accessible et formulaire présent', async ({ page }) => {
  await page.goto('/login')
  await expect(page.locator('input[type="email"]')).toBeVisible()
  await expect(page.locator('input[type="password"]')).toBeVisible()
  await expect(page.locator('button[type="submit"]')).toBeVisible()
})

test('page register accessible et formulaire complet', async ({ page }) => {
  await page.goto('/register')
  await expect(page.locator('input[type="text"]')).toBeVisible()
  await expect(page.locator('input[type="email"]')).toBeVisible()
  const passwordFields = page.locator('input[type="password"]')
  await expect(passwordFields).toHaveCount(2)
})
