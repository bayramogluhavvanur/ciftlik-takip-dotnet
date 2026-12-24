import time
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:4200"


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    # Arayüzü izlemek istemezsen aşağıdaki satırı açabilirsin:
    # options.add_argument("--headless=new")
    tarayici = webdriver.Chrome(options=options)
    tarayici.set_window_size(1280, 900)
    yield tarayici
    tarayici.quit()


def kayit_ol(driver, bekle, kullanici_adi, email, telefon, sifre):
    driver.get(f"{BASE_URL}/kayit")
    bekle.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "input[formControlName='kullaniciAdi']"))).send_keys(kullanici_adi)
    driver.find_element(By.CSS_SELECTOR, "input[formControlName='email']").send_keys(email)
    driver.find_element(By.CSS_SELECTOR, "input[formControlName='telefon']").send_keys(telefon)
    driver.find_element(By.CSS_SELECTOR, "p-password[formControlName='sifre'] input").send_keys(sifre)
    driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
    bekle.until(lambda d: "/kayit" not in d.current_url and "/giris" not in d.current_url)


def test_kayit_giris_tarla_ve_veri_izolasyonu(driver):
    bekle = WebDriverWait(driver, 15)
    benzersiz = str(int(time.time()))
    k1 = f"test_ciftci1_{benzersiz}"
    k2 = f"test_ciftci2_{benzersiz}"
    sifre = "TestSifre123"
    tarla_adi = f"Selenium Tarla {benzersiz}"

    # 1. Korumalı sayfaya girişsiz erişim -> /giris yönlendirmesi
    driver.get(f"{BASE_URL}/tarlalar")
    bekle.until(EC.url_contains("/giris"))

    # 2. Kullanıcı 1 kayıt olur
    kayit_ol(driver, bekle, k1, f"{k1}@test.com", "05551112233", sifre)

    # 3. Tarlalar sayfasına gider ve yeni tarla ekler
    driver.get(f"{BASE_URL}/tarlalar")
    yeni_btn = bekle.until(EC.element_to_be_clickable((By.XPATH, "//button[.//*[contains(@class,'pi-plus')]]")))
    yeni_btn.click()

    isim_input = bekle.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "p-dialog input[formControlName='isim']")))
    isim_input.send_keys(tarla_adi)
    driver.find_element(By.CSS_SELECTOR, "p-dialog button[type='submit']").click()

    bekle.until(EC.text_to_be_present_in_element((By.TAG_NAME, "p-table"), tarla_adi))

    # 4. Çıkış yapıp Kullanıcı 1 ile tekrar giriş yapar
    driver.execute_script("localStorage.removeItem('ciftlik_token');")
    driver.get(f"{BASE_URL}/giris")
    bekle.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "input[formControlName='kullaniciAdi']"))).send_keys(k1)
    driver.find_element(By.CSS_SELECTOR, "p-password[formControlName='sifre'] input").send_keys(sifre)
    driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
    bekle.until(lambda d: "/giris" not in d.current_url)

    # 5. Kullanıcı 2 kayıt olur ve Kullanıcı 1'in tarlasını görmemelidir
    driver.execute_script("localStorage.removeItem('ciftlik_token');")
    kayit_ol(driver, bekle, k2, f"{k2}@test.com", "05554445566", sifre)
    driver.get(f"{BASE_URL}/tarlalar")
    bekle.until(EC.presence_of_element_located((By.TAG_NAME, "p-table")))
    time.sleep(1)
    assert tarla_adi not in driver.find_element(By.TAG_NAME, "p-table").text