import { test, expect, Page } from '@playwright/test';
import UserData from '../../test-data/login.json';

test.describe.serial('Cart and Checkout Flow', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    // Automatically inherits storageState from your playwright.config.ts project
    page = await browser.newPage();
  });

  test.afterAll(async () => {
    await page.close();
  });
  

test("Dashboard screen", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')
    //hello
})

test("Empty cart", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')
    await page.locator("//button[@routerlink='/dashboard/cart']").click();
    const text = await page.locator("//h1[text()='No Products in Your Cart !']").innerText();
    console.log("Item text: " + text);
    await expect(text).toBe("No Products in Your Cart !");
})

test("adding items to cart", async ({page}) => {
    const itemName = "adidas original";
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')

    const labelText: string = await page
    .locator("//button[@routerlink='/dashboard/cart']/label")
    .innerText();

    console.log(labelText); 
    //await page.locator(`//div[@class='card']//div[@class='card-body']//h5//b[contains(text(),'${itemName}')]//ancestor::div[@class='card-body']//following-sibling::div[@class='card-footer']//button`).click()
    const cartLabel = page.locator("//button[contains(@routerlink,'cart')]/label");
    const before = await cartLabel.innerText();
    const beforeCount = Number(before.trim())|| 0;
    
    
    await console.log("Before : "+beforeCount);
    await page.locator("//div[@class='card']//div[@class='card-body']//h5//b[contains(text(),'ADIDAS ORIGINAL')]//ancestor::div[@class='card-body']//button//i[@class='fa fa-shopping-cart']").click();
    
    const expectedCount = beforeCount + 1;
    await expect(cartLabel).toHaveText(String(expectedCount));

    // 4. Read 'after' value and verify it incremented by 1
    const afterText = await cartLabel.innerText();
    const afterCount = Number(afterText.trim());
    console.log("After : " + afterCount);

    expect(afterCount).toBe(beforeCount + 1);
})



test("Cart screen", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')
    await page.locator("//button[@routerlink='/dashboard/cart']").click();
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/cart')
    

})

test("Validate cart items", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')
    await page.locator("//button[@routerlink='/dashboard/cart']").click();
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/cart')
    await page.waitForSelector("//li[contains(@class,'items')]//h3");
    const cartItems = await page.locator("//li[contains(@class,'items')]//h3")
    console.log("Cart items count: " + await  cartItems.count());
    await expect(await cartItems.count()).toBeGreaterThan(0);
    (await cartItems.allInnerTexts()).forEach((itemName) => {
        console.log("Cart item: " + itemName);
        expect(itemName.toLowerCase()).toContain("adidas original");
    })

  })

  test("Checkout screen", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')
    await page.locator("//button[@routerlink='/dashboard/cart']").click();
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/cart')
    await page.locator("//button[contains(text(),'Checkout')]").click();
    await expect(page).toHaveURL(/dashboard\/order/)
  })

  test("Place order", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login")
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash')
    await page.locator("//button[@routerlink='/dashboard/cart']").click();
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/cart')
    await page.locator("//button[contains(text(),'Checkout')]").click();
    await expect(page).toHaveURL(/dashboard\/order/)
    await page.locator("//div[text()='Credit Card Number ']/parent::div/input").fill("1234 5678 9012 3456");
    await page.waitForSelector("//div[text()='Name on Card ']/parent::div/input");
    const expiryDropdowns = page.locator("//div[normalize-space()='Expiry Date']/parent::div/select");

    await expiryDropdowns.first().selectOption('12'); // Month (index 0)
    await expiryDropdowns.nth(1).selectOption('25');
    await page.locator("//div[contains(text(),'CVV')]/parent::div/input").fill("123");
    await page.locator("//div[text()='Name on Card ']/parent::div/input").fill("John Doe");
    await page.locator("//div[text()='Apply Coupon ']/parent::div/input").fill("rahulshettyacademy");
    await page.getByRole('button', { name: 'Apply Coupon' }).click();
    const emailText = await page.locator(`//label[text()='${UserData.useremail}']/parent::div/input`).inputValue();
    // await  page.getByPlaceholder('Select Country').fill("india");
    // await page.locator("//button[@class='ta-item list-group-item ng-star-inserted']//span[text()=' India']").click();
    // await page.locator("//a").filter({ hasText: 'Place Order' }).click();

    await page.getByPlaceholder('Select Country').pressSequentially('ind', { delay: 100 });

    // 2. Wait for the dropdown container and click the exact "India" button (not "British Indian Ocean Territory")
    const dropdown = page.locator('.ta-results');
    await dropdown.waitFor();
    await dropdown.locator('button').filter({ hasText: /^ India$/ }).click();

    // 3. Click Place Order
    await page.locator('a.action__submit').click();
    console.log("Email text: " + emailText);

    await expect(page).toHaveURL(/dashboard\/thanks/);
    await expect(page.locator('.hero-primary')).toHaveText(' Thankyou for the order. ');

    //await page.pause();
  })

   



})