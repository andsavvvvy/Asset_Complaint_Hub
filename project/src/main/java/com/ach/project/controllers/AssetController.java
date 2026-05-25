package com.ach.project.controllers;

import com.ach.project.entities.models.Asset;
import com.ach.project.entities.models.Employee;
import com.ach.project.service.AssetService;
import com.ach.project.service.ComplaintService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/assets")
public class AssetController {

    public static class AssetRequest {
        public String name;
        public String serialNumber;
        public Long emplId;
        public Long changerEmplId;
    }

    private final AssetService assetService;
    private final ComplaintService complaintService;

    public AssetController(AssetService assetService, ComplaintService complaintService) {
        this.assetService = assetService;
        this.complaintService = complaintService;
    }

    @GetMapping
    public ResponseEntity<List<Asset>> getAll() {
        return ResponseEntity.ok(assetService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return assetService.getById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("{\"error\":\"Asset not found\"}"));
    }

    @GetMapping("/employee/{emplId}")
    public ResponseEntity<List<Asset>> getByEmployee(@PathVariable Long emplId) {
        return ResponseEntity.ok(assetService.getByEmployee(emplId));
    }

    @GetMapping("/search/name")
    public ResponseEntity<List<Asset>> searchByName(@RequestParam String name) {
        return ResponseEntity.ok(assetService.searchByName(name));
    }

    @GetMapping("/search/serial")
    public ResponseEntity<List<Asset>> searchBySerial(@RequestParam String serialNumber) {
        return ResponseEntity.ok(assetService.searchBySerialNumber(serialNumber));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> create(@RequestBody AssetRequest dto) {
        try {
            Employee emp = new Employee();
            emp.setId(dto.emplId);

            Asset asset = new Asset();
            asset.setName(dto.name);
            asset.setSerialNumber(dto.serialNumber);
            asset.setEmployee(emp);

            return ResponseEntity.ok(assetService.createAsset(asset));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("Serial number"))
                return ResponseEntity.status(409).body("{\"error\":\"Serial number already exists\"}");
            return ResponseEntity.status(500).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody AssetRequest dto) {
        try {
            Asset existing = assetService.getById(id)
                    .orElseThrow(() -> new RuntimeException("Asset not found"));
            Long oldEmplId = existing.getEmployee() != null ? existing.getEmployee().getId() : null;

            Asset data = new Asset();
            data.setName(dto.name);
            data.setSerialNumber(dto.serialNumber);
            if (dto.emplId != null) {
                Employee emp = new Employee();
                emp.setId(dto.emplId);
                data.setEmployee(emp);
            }
            Asset updated = assetService.updateAsset(id, data);

            if (dto.emplId != null && oldEmplId != null && !dto.emplId.equals(oldEmplId)) {
                Long changerId = dto.changerEmplId != null ? dto.changerEmplId : dto.emplId;
                try {
                    complaintService.transferComplaintsWithAsset(id, dto.emplId, changerId);
                } catch (Exception ignored) {}
            }

            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            assetService.deleteAsset(id);
            return ResponseEntity.ok("{\"message\":\"Asset deleted\"}");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"Asset not found\"}");
        }
    }
}
